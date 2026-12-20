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
const MAX_FIT = 10; // px of extra spacing between blocks, never stretches type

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
    return { top, bottom: H - bottom, left, right: W - right, contentBottom: bottom };
  }, [pageH, pageW]);

const setFit = (v) => page.evaluate((x) => document.documentElement.style.setProperty('--fit', `${x}px`), v);

// 1. Fit check at zero extra spacing.
await setFit(0);
let m = await measure(SIZE.h, SIZE.w);
const report = [];
let failed = false;
if (m.bottom < 0) {
  console.error(`FAIL: content needs more than one page, about ${Math.ceil(-m.bottom)}px over. Shorten the content.`);
  await browser.close();
  process.exit(1);
}

// 2. Balance: raise spacing between blocks until the bottom margin matches the top margin.
let lo = 0, hi = MAX_FIT;
if (m.bottom > m.top + TOL) {
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    await setFit(mid);
    m = await measure(SIZE.h, SIZE.w);
    if (m.bottom > m.top) lo = mid;
    else hi = mid;
  }
  await setFit(lo);
  m = await measure(SIZE.h, SIZE.w);
}
const fit = await page.evaluate(() => document.documentElement.style.getPropertyValue('--fit'));
report.push(`spacing added between blocks: ${fit || '0px'} (max ${MAX_FIT}px)`);

// 3. Margins.
const px = (v) => `${v.toFixed(0)}px (${(v / 96).toFixed(2)}in)`;
report.push(`margins  top ${px(m.top)}  bottom ${px(m.bottom)}  left ${px(m.left)}  right ${px(m.right)}`);
const vals = [m.top, m.bottom, m.left, m.right];
const spread = Math.max(...vals) - Math.min(...vals);
if (spread > TOL) {
  failed = true;
  const why = m.bottom > m.top + TOL
    ? `bottom is ${(m.bottom - m.top).toFixed(0)}px emptier than top. Do not stretch type: add real content to fill it, or say what is missing.`
    : m.bottom < m.top - TOL
      ? `content runs ${(m.top - m.bottom).toFixed(0)}px into the bottom margin. Trim a line or two.`
      : 'left and right differ from top and bottom. Check the page padding and any element overflowing sideways.';
  report.push(`FAIL margins differ by ${spread.toFixed(0)}px: ${why}`);
} else {
  report.push(`OK margins equal within ${TOL}px`);
}

// 4. Short last lines in bullets and paragraphs.
const shorts = await page.evaluate(() => {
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
if (shorts.length) {
  failed = true;
  report.push(`FAIL short last lines (tighten the text or add real detail):\n  - ${shorts.join('\n  - ')}`);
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
