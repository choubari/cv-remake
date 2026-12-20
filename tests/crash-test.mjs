#!/usr/bin/env node
// Crash test for the PDF step: builds CVs of many sizes and awkward contents from
// both templates, renders each with scripts/render.mjs and tallies the checks.
// Usage: node tests/crash-test.mjs [outdir]
// Exit code 1 if any case that should pass does not.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || join(root, 'tests', 'out');
mkdirSync(out, { recursive: true });

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const B = [
  'Developed a quaternion-based control modification that optimizes control allocation within a quadrotor\'s actuator limits, improving stability by [X%].',
  'Modeled and simulated quadrotor dynamics in MATLAB/Simulink to quantify the improvements of the proposed controller.',
  'Extended C++ code architectures for prototype implementation and ran hardware-in-the-loop simulations with Gazebo/ROS.',
  'Reported mission performance under varied initial conditions to confirm reliability before launch, for 3 Critical Design Reviews.',
  'Built the React front end and Flask API, containerized with Docker Compose and load balanced on AWS to serve thousands of users per second.',
  'Integrated Azure AD B2C for secure authentication and identity management across 2 environments.',
  'Led 6 engineers through weekly design reviews, mentoring 2 juniors to their first production release.',
  'Cut the nightly build from 48 to 19 minutes by caching dependencies and parallelizing the test suite in GitHub Actions.',
];
const bullets = (n, off = 0) => Array.from({ length: n }, (_, i) => B[(i + off) % B.length]);

const role = (i, nb, o = {}) => ({
  company: o.company || `Company ${i + 1} - builds [what the product does]`,
  title: o.title || `Software Engineer ${i + 1}`,
  dates: `Jan ${2024 - i * 2} - Dec ${2025 - i * 2}`,
  loc: 'Casablanca, Morocco',
  bullets: o.bullets || bullets(nb, i),
});
const skills = [['Languages', 'Python, TypeScript, Java, C++'], ['Tools', 'Docker, AWS, React, Flask, Redis']];

// Each case: roles, projects, education rows, skills rows, expectation.
//   pass       layout checks must all pass
//   underfull  too little content for a page: must say so, not silently leave a hole
//   overflow   too much content: must refuse and say so
const base = () => ({ roles: [role(0, 3), role(1, 3), role(2, 2)], projects: [role(3, 2)], edu: 2, skills });
const cases = {
  'tiny (1 role, 2 bullets)': { roles: [role(0, 2)], projects: [], edu: 1, skills: skills.slice(0, 1), expect: 'underfull' },
  'short (2 roles, 1 project)': { roles: [role(0, 3), role(1, 2)], projects: [role(2, 2)], edu: 1, skills, expect: 'underfull-or-pass' },
  'medium (3 roles, 1 project)': { ...base(), expect: 'pass' },
  'full (3 roles, 2 projects)': { roles: [role(0, 3), role(1, 3), role(2, 3)], projects: [role(3, 3), role(4, 2)], edu: 2, skills, expect: 'pass-or-overflow' },
  'dense (4 roles, 3 projects)': { roles: [role(0, 3), role(1, 3), role(2, 3), role(3, 3)], projects: [role(4, 3), role(5, 3), role(6, 3)], edu: 2, skills, expect: 'overflow' },
  'overlong (7 roles x 4 bullets)': { roles: Array.from({ length: 7 }, (_, i) => role(i, 4)), projects: [role(0, 3)], edu: 2, skills, expect: 'overflow' },
  'edge: long URL and long names': {
    ...base(),
    roles: [role(0, 3, { company: 'Very Long International Technology Consulting and Software Engineering Company Holdings - builds [what the product does]', title: 'Senior Principal Staff Software Engineer, Platform and Infrastructure' }),
      role(1, 2, { bullets: ['See https://github.com/someone/a-really-long-repository-name-that-cannot-wrap-anywhere-nicely/pull/12345678901234567890 for the details of the change.', 'Shipped it.'] }), role(2, 3)],
    name: 'Maximilienne Alexandra Bouchra-Fernandez de la Cruz', expect: 'pass',
  },
  'edge: special characters and accents': {
    ...base(),
    roles: [role(0, 2, { company: 'R&D <Labs> "Éclair" & Co', title: 'Ingénieur logiciel & chef d\'équipe', bullets: ['Réduit le temps de réponse de 4 s à 0,6 s avec Redis & PostgreSQL <15 ms p95>.', 'Encadré 3 stagiaires à l\'école d\'été (≈ 40 étudiants).'] }), role(1, 3), role(2, 3)],
    expect: 'pass',
  },
  'edge: no education, no skills': { ...base(), roles: [role(0, 3), role(1, 3), role(2, 3), role(3, 3)], edu: 0, skills: [], expect: 'pass' },
};

const classic = (c) => {
  const entry = (r) => `<div class="entry"><div class="row"><span class="entry-title">${esc(r.company)}</span><span class="entry-date">${r.dates}</span></div><div class="row"><span class="entry-sub">${esc(r.title)}</span><span class="entry-loc">${r.loc}</span></div><ul>${r.bullets.map((b) => `<li>${/^See https/.test(b) ? b.replace(/(https\S+)/, '<a href="$1">$1</a>') : esc(b)}</li>`).join('')}</ul></div>`;
  const sec = (t, inner) => (inner ? `<section><h2>${t}</h2>${inner}</section>` : '');
  return `<div class="page"><header><h1>${esc(c.name || 'Jane Doe')}</h1><div class="contacts"><span>jane@example.com</span><span>+212 600-000000</span><span><a href="https://github.com/jane">github</a></span><span><a href="https://linkedin.com/in/jane">linkedin</a></span></div></header>`
    + sec('Experience', c.roles.map(entry).join(''))
    + sec('Projects', c.projects.map(entry).join(''))
    + sec('Education', Array.from({ length: c.edu }, (_, i) => `<div class="entry"><div class="row"><span class="entry-title">Degree ${i + 1}</span><span class="entry-date">20${15 + i} - 20${19 + i}</span></div><div class="row"><span class="entry-sub">University</span><span class="entry-loc">Rabat, Morocco</span></div></div>`).join(''))
    + sec('Skills', c.skills.length ? `<div class="skills">${c.skills.map(([l, v]) => `<div class="skill-row"><span class="skill-label">${l}</span><span class="skill-items">${v.split(', ').map((x) => `<span>${x}</span>`).join('')}</span></div>`).join('')}</div>` : '')
    + '</div>';
};
const clean = (c) => {
  const entry = (r) => `<div class="entry"><div class="entry-date">${r.dates}</div><div class="entry-company">${esc(r.company)}, ${r.loc}</div><div class="entry-title">${esc(r.title)}</div><ul>${r.bullets.map((b) => `<li>${/^See https/.test(b) ? b.replace(/(https\S+)/, '<a href="$1">$1</a>') : esc(b)}</li>`).join('')}</ul></div>`;
  const sec = (t, inner, cls = '') => (inner ? `<section class="${cls}"><h2>${t}</h2>${inner}</section>` : '');
  const header = readFileSync(join(root, 'assets/clean.html'), 'utf8').match(/<header>[\s\S]*<\/header>/)[0].replace('[Full Name]', esc(c.name || 'Jane Doe')).replace('[phone]', '+212 600-000000').replace('[email]', 'jane@example.com').replace('[github.com/username]', 'github.com/jane');
  return `<div class="page">${header}`
    + sec('Experience', c.roles.map(entry).join(''))
    + sec('Projects', c.projects.map(entry).join(''))
    + sec('Education', Array.from({ length: c.edu }, (_, i) => `<div class="edu-row"><span class="school">University</span><span class="degree">Degree ${i + 1}</span><span class="dates">20${15 + i} - 20${19 + i}</span></div>`).join(''))
    + sec('Skills', c.skills.map(([l, v]) => `<p><b>${l}:</b> <i>${v}</i></p>`).join(''), 'skills')
    + '</div>';
};

const run = (html, pdf, paper) => {
  try {
    const o = execFileSync('node', [join(root, 'scripts/render.mjs'), html, pdf, '--paper', paper], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { code: 0, text: o };
  } catch (e) { return { code: e.status, text: `${e.stdout || ''}${e.stderr || ''}` }; }
};

const rows = [];
let bad = 0;
for (const tpl of ['classic', 'clean']) {
  const src = readFileSync(join(root, `assets/${tpl}.html`), 'utf8');
  const head = src.slice(0, src.indexOf('<div class="page">'));
  for (const [name, c] of Object.entries(cases)) {
    for (const paper of ['letter', 'a4']) {
      const id = `${tpl}-${name.replace(/[^a-z0-9]+/gi, '_')}-${paper}`;
      const html = join(out, `${id}.html`), pdf = join(out, `${id}.pdf`);
      writeFileSync(html, `${head}${(tpl === 'classic' ? classic : clean)(c)}</div></body></html>`.replace('</div></body></html></div></body></html>', '</div></body></html>'));
      const r = run(html, pdf, paper);
      const t = r.text;
      const fails = (t.match(/^FAIL.*$/gm) || []).filter((l) => !l.startsWith('FAIL short last lines'));
      const orphans = (t.match(/last line \d+%/g) || []).length;
      const setup = (t.match(/page setup: (.*)/) || [])[1] || '-';
      const margins = (t.match(/^margins\s+(.*)$/m) || [])[1] || '-';
      const layoutOk = r.code === 0 || (fails.length === 0 && /OK one page/.test(t));
      let verdict;
      const refused = /needs more than one page/.test(t);
      const saysShort = fails.some((l) => /too short/.test(l));
      if (c.expect === 'overflow') verdict = refused ? 'ok (refused, too long)' : layoutOk ? 'ok (fits)' : 'BAD';
      else if (c.expect === 'pass-or-overflow') verdict = refused ? 'ok (refused, too long)' : layoutOk ? 'ok' : 'BAD';
      else if (c.expect === 'underfull-or-pass') verdict = saysShort ? 'ok (says add content)' : layoutOk ? 'ok' : 'BAD';
      else if (c.expect === 'underfull') verdict = saysShort ? 'ok (says add content)' : layoutOk ? 'ok' : 'BAD';
      else verdict = layoutOk ? 'ok' : `BAD: ${(fails[0] || t.split('\n')[0]).slice(0, 110)}`;
      if (verdict.startsWith('BAD')) bad++;
      rows.push({ id, verdict, orphans, setup, margins });
    }
  }
}
// Sweep: grow the content one bullet group at a time and make sure the passing sizes are one
// continuous window (no dead zone in the middle where nothing works).
const sweep = [];
for (const tpl of ['classic', 'clean']) {
  const src = readFileSync(join(root, `assets/${tpl}.html`), 'utf8');
  const head = src.slice(0, src.indexOf('<div class="page">'));
  const statuses = [];
  for (let n = 3; n <= 26; n++) {
    const roles = []; let left = n;
    for (let i = 0; left > 0 && i < 4; i++) { const k = Math.min(3, left); roles.push(role(i, k, { bullets: bullets(k, i + n) })); left -= k; }
    const projects = []; for (let i = 0; left > 0; i++) { const k = Math.min(2, left); projects.push(role(10 + i, k, { bullets: bullets(k, i + 3) })); left -= k; }
    const c = { roles, projects, edu: 2, skills };
    const html = join(out, `sweep-${tpl}-${n}.html`), pdf = join(out, `sweep-${tpl}-${n}.pdf`);
    writeFileSync(html, `${head}${(tpl === 'classic' ? classic : clean)(c)}</div></body></html>`.replace('</div></body></html></div></body></html>', '</div></body></html>'));
    const t = run(html, pdf, 'letter').text;
    const fails = (t.match(/^FAIL.*$/gm) || []).filter((l) => !l.startsWith('FAIL short last lines'));
    statuses.push(/needs more than one page/.test(t) ? 'L' : fails.some((l) => /too short/.test(l)) ? 'S' : fails.length ? 'X' : 'P');
  }
  const str = statuses.join('');
  const firstP = str.indexOf('P'), lastP = str.lastIndexOf('P');
  const dead = firstP >= 0 && /[SX]/.test(str.slice(firstP, lastP + 1));
  if (dead || !/P/.test(str) || /X/.test(str)) bad++;
  sweep.push(`${tpl}: bullets 3..26 -> ${str}   (S too short, P pass, L too long, X other failure)${dead ? '  DEAD ZONE' : ''}`);
}
console.log('SWEEP\n' + sweep.join('\n') + '\n');
console.log('case | verdict | orphan flags | page setup | margins');
for (const r of rows) console.log(`${r.id} | ${r.verdict} | ${r.orphans} | ${r.setup} | ${r.margins}`);
console.log(`\n${rows.length} runs, ${bad} bad. Output in ${out}`);
process.exit(bad ? 1 : 0);
