#!/usr/bin/env node
// Render a CV HTML file to a one-page PDF and check it.
// Usage: node scripts/render.mjs cv.html cv.pdf [--paper letter|a4]
// Needs Playwright with Chromium. Writes <out>.preview.png next to the PDF.

import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const files = args.filter((a) => !a.startsWith('--') && a !== 'letter' && a !== 'a4');
const paperIdx = args.indexOf('--paper');
const paper = (paperIdx >= 0 ? args[paperIdx + 1] : 'letter').toLowerCase();
const [input, output] = files;
if (!input || !output || !['letter', 'a4'].includes(paper)) {
  console.error('Usage: node scripts/render.mjs cv.html cv.pdf [--paper letter|a4]');
  process.exit(2);
}

const require = createRequire(import.meta.url);
function loadPlaywright() {
  const tries = [() => require('playwright'), () => require(`${execSync('npm root -g').toString().trim()}/playwright`)];
  for (const t of tries) {
    try { return t(); } catch { /* try next */ }
  }
  console.error('Playwright not found. Run: npm i playwright && npx playwright install chromium');
  process.exit(3);
}
const { chromium } = loadPlaywright();

// Paper size in CSS pixels (96 per inch).
const SIZE = { letter: { w: 816, h: 1056, css: '8.5in 11in' }, a4: { w: 794, h: 1123, css: '210mm 297mm' } }[paper];
const TOL = 6; // px tolerance on margins
const MAX_FIT = 24; // px of extra spacing between blocks
const MIN_M = 0.4 * 96; // smallest page margin, px
const MAX_M = 0.6 * 96; // largest page margin, px
const MIN_SCALE = 0.95; // smallest text scale (body stays at 9.5pt or more)
const MAX_SCALE = 1.15; // largest text scale (11.5pt body)

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: SIZE.w, height: SIZE.h } });
await page.goto(pathToFileURL(resolve(input)).href);
await page.emulateMedia({ media: 'print' });
await page.addStyleTag({ content: `@page{size:${SIZE.css};margin:0} html,body{width:${SIZE.w}px} .page{width:${SIZE.w}px;height:${SIZE.h}px;overflow:hidden;break-after:avoid}` });
await page.evaluate(() => document.fonts.ready);

// Extents of all rendered text, in px from the page edges.
const measure = (pageH, pageW) =>
  page.evaluate(([H, W]) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let top = Infinity, bottom = 0, left = Infinity, right = 0;
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (!n.textContent.trim()) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const b of r.getClientRects()) {
        if (!b.width) continue;
        top = Math.min(top, b.top + scrollY); bottom = Math.max(bottom, b.bottom + scrollY);
        left = Math.min(left, b.left); right = Math.max(right, b.right);
      }
    }
    const cs = getComputedStyle(document.querySelector('.page'));
    const padL = parseFloat(cs.paddingLeft), padR = parseFloat(cs.paddingRight);
    return { top, bottom: H - bottom, left: padL, right: padR, contentBottom: bottom, overflowX: Math.max(0, right - (W - padR)), minLeft: left, padL };
  }, [pageH, pageW]);

const findShorts = () =>
  page.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('li, p')) {
    const r = document.createRange();
    r.selectNodeContents(el);
    const rects = [...r.getClientRects()].filter((b) => b.width > 1);
    const lines = new Map();
    for (const b of rects) {
      const k = Math.round(b.top / 3);
      const cur = lines.get(k) || { l: Infinity, r: 0 };
      cur.l = Math.min(cur.l, b.left); cur.r = Math.max(cur.r, b.right);
      lines.set(k, cur);
    }
    const ls = [...lines.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1].r - e[1].l);
    if (ls.length < 2) continue;
    const full = el.getBoundingClientRect().width;
    const last = ls[ls.length - 1];
    const min = ls.length === 2 ? 0.5 : 0.25;
    if (last < full * min) out.push(`"${el.textContent.trim().slice(0, 60)}..." last line ${Math.round((last / full) * 100)}% of width`);
  }
  return out;
});

// 1. Solve the page setup so all four margins are equal and the page is full.
//    One looseness knob t from 0 (tight) to 1 (loose) moves margin, text scale and line height together,
//    so short CVs get airier pages and long CVs get denser ones. Small spacing between blocks fine-tunes.
const set = (k, v) => page.evaluate(([a, b]) => document.documentElement.style.setProperty(a, b), [k, v]);
const baseLh = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lh')) || 1.3);
const lerp = (a, b, t) => a + (b - a) * t;
const state = { t: 0, fit: 0 };
const params = () => ({ margin: lerp(MIN_M, MAX_M, state.t), scale: lerp(MIN_SCALE, MAX_SCALE, state.t), lh: baseLh - 0.08 * (1 - state.t) });
const apply = async () => {
  const q = params();
  await set('--margin', `${q.margin}px`);
  await set('--scale', String(q.scale));
  await set('--lh', String(q.lh));
  await set('--fit', `${state.fit}px`);
  return measure(SIZE.h, SIZE.w);
};
// f = bottom gap minus top gap. f > 0: page not full. f < 0: content runs into the bottom margin.
const f = (m) => m.bottom - m.top;
const report = [];
let failed = false;

state.t = 0;
let m = await apply();
if (f(m) < -TOL) {
  console.error(`FAIL: content needs more than one page, about ${Math.ceil(-f(m))}px over even at the tightest setup (margin ${(MIN_M / 96).toFixed(2)}in, text scale ${MIN_SCALE}). Cut or tighten content.`);
  await browser.close();
  process.exit(1);
}
state.t = 1;
m = await apply();
if (f(m) < 0) {
  let lo = 0, hi = 1; // largest t with f >= 0
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    state.t = mid;
    m = await apply();
    if (f(m) >= 0) lo = mid; else hi = mid;
  }
  state.t = lo;
  m = await apply();
}
if (f(m) > TOL) { // leftover gap (a line wrap can jump): spread it as spacing between blocks
  let lo = 0, hi = MAX_FIT;
  state.fit = hi;
  m = await apply();
  if (f(m) < 0) {
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      state.fit = mid;
      m = await apply();
      if (f(m) >= 0) lo = mid; else hi = mid;
    }
    state.fit = lo;
    m = await apply();
  }
}

// Orphan-aware refinement: loosening the page narrows the lines and can create short last lines.
// Try slightly tighter setups (a little less margin and text size) and balance them with block spacing.
if ((await findShorts()).length) {
  const best = { t: state.t, fit: state.fit };
  const t0 = state.t;
  let found = false;
  for (let k = 1; k <= 30 && !found; k++) {
    const t = t0 - k * 0.01;
    if (t < 0) break;
    state.t = t; state.fit = 0;
    m = await apply();
    if (f(m) < 0) continue;
    if (f(m) > TOL) {
      let lo = 0, hi = MAX_FIT;
      state.fit = hi; m = await apply();
      if (f(m) < 0) {
        for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; state.fit = mid; m = await apply(); if (f(m) >= 0) lo = mid; else hi = mid; }
        state.fit = lo; m = await apply();
      }
    }
    if (Math.abs(f(m)) <= TOL && !(await findShorts()).length) found = true;
  }
  if (!found) { state.t = best.t; state.fit = best.fit; m = await apply(); }
}
const q = params();
report.push(`page setup: margin ${(q.margin / 96).toFixed(2)}in, text scale ${q.scale.toFixed(2)} (body ${(10 * q.scale).toFixed(1)}pt), line height ${q.lh.toFixed(2)}, spacing added between blocks ${state.fit.toFixed(1)}px`);

// 3. Margins.
if (m.overflowX > 1) { failed = true; report.push(`FAIL text runs ${m.overflowX.toFixed(0)}px past the right margin (long unbreakable word or link?)`); }
const px = (v) => `${v.toFixed(0)}px (${(v / 96).toFixed(2)}in)`;
report.push(`margins  top ${px(m.top)}  bottom ${px(m.bottom)}  left ${px(m.left)}  right ${px(m.right)}`);
const vals = [m.top, m.bottom, m.left, m.right];
const spread = Math.max(...vals) - Math.min(...vals);
if (spread > TOL) {
  failed = true;
  const why = f(m) > TOL
    ? `bottom is ${f(m).toFixed(0)}px emptier than top even at the largest margin (${(MAX_M / 96).toFixed(1)}in). The CV is too short for a full page: add real content (what is missing?), do not stretch type.`
    : f(m) < -TOL
      ? `content runs ${(-f(m)).toFixed(0)}px into the bottom margin. Trim a line or two.`
      : 'left and right differ from top and bottom. Check the page padding and any element overflowing sideways.';
  report.push(`FAIL margins differ by ${spread.toFixed(0)}px: ${why}`);
} else {
  report.push(`OK margins equal within ${TOL}px`);
}

// 4. Short last lines in bullets and paragraphs.
const shorts = await findShorts();
const placeholderCount = await page.evaluate(() => (document.body.innerText.match(/\[[^\]]+\]/g) || []).length);
if (shorts.length) {
  const list = `\n  - ${shorts.join('\n  - ')}`;
  if (placeholderCount > 0) {
    // Draft with placeholders: the wording will change when they are filled, so wrapping is not final.
    report.push(`WARN short last lines, not final while ${placeholderCount} placeholders remain. Run again after they are filled, then tighten:${list}`);
  } else {
    failed = true;
    report.push(`FAIL short last lines (tighten the text or add real detail):${list}`);
  }
} else report.push('OK no short last lines');

// 5. Text levels and links.
const sizes = await page.evaluate(() => {
  const sel = { name: 'h1', heading: 'h2', 'entry title': '.entry-title', body: 'li, p' };
  const o = {};
  for (const [k, s] of Object.entries(sel)) {
    const el = document.querySelector(s);
    if (el) o[k] = parseFloat(getComputedStyle(el).fontSize) * 0.75;
  }
  return o;
});
report.push('font sizes (pt): ' + Object.entries(sizes).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', '));
const bodySize = sizes.body;
if (bodySize && bodySize < 9.5) { failed = true; report.push('FAIL body text under 9.5pt'); }
if (sizes.name <= sizes.heading || sizes.heading <= sizes['entry title']) report.push('WARN name, heading and entry title sizes should step down visibly');

const links = await page.evaluate(() =>
  [...document.querySelectorAll('a')].map((a) => ({ href: a.getAttribute('href'), underlined: getComputedStyle(a).textDecorationLine.includes('underline'), text: a.textContent.trim() })));
const bad = links.filter((l) => !l.underlined || !l.href);
report.push(`links: ${links.length}${bad.length ? `, FAIL ${bad.length} not underlined or without href` : ', all underlined'}`);
if (bad.length) failed = true;
const placeholders = (await page.evaluate(() => document.body.innerText.match(/\[[^\]]+\]/g) || [])).length;
report.push(`placeholders left: ${placeholders}`);

// 6. Export, then verify the PDF is one page.
const pdf = await page.pdf({ width: `${SIZE.w}px`, height: `${SIZE.h}px`, printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, preferCSSPageSize: true });
const { writeFileSync } = await import('node:fs');
writeFileSync(output, pdf);
const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
report.push(pages === 1 ? 'OK one page' : `FAIL ${pages} pages`);
if (pages !== 1) failed = true;

const preview = output.replace(/\.pdf$/i, '') + '.preview.png';
await page.screenshot({ path: preview, fullPage: true });
await browser.close();

console.log(report.join('\n'));
console.log(`\nPDF: ${output}\nPreview: ${preview}\n${failed ? 'RESULT: fix the items marked FAIL, then run again.' : 'RESULT: all checks passed. Now look at the preview.'}`);
process.exit(failed ? 1 : 0);
