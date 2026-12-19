// Browser checks: opens every page and every tab on a phone-sized screen and fails on
// JavaScript errors, horizontal overflow or malformed quizzes.
// Serve the repository root first (python3 -m http.server 8080), then: node tools/check-site.mjs
import { chromium } from 'playwright';

const BASE = process.env.SITE_URL || 'http://localhost:8080/';
const problems = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on('pageerror', e => problems.push(`JS error on ${page.url()}: ${e.message}`));
page.on('console', m => { if (m.type() === 'error') problems.push(`Console error on ${page.url()}: ${m.text()}`); });

await page.goto(BASE);
await page.waitForFunction(() => window.DPS && DPS.patterns && Object.keys(DPS.patterns).length > 0);
const routes = await page.evaluate(() => ['#/', '#/help', '#/about', '#/glossary',
  ...DPS.sections.map(s => '#/' + s.id),
  ...Object.values(DPS.patterns).map(p => `#/${p.section}/${p.id}`)]);

let tabs = 0;
for (const r of routes) {
  await page.evaluate(h => { location.hash = h; }, r);
  await page.waitForTimeout(100);
  const hrefs = await page.$$eval('.tab', ts => ts.map(t => t.getAttribute('href')));
  for (const t of hrefs.length ? hrefs : [r]) {
    await page.evaluate(h => { location.hash = h; }, t);
    await page.waitForFunction(() => !/Loading the code/.test(document.querySelector('main').innerText), null, { timeout: 10000 }).catch(() => problems.push(`${t} kept loading`));
    await page.waitForTimeout(120);
    tabs++;
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 1) problems.push(`${t} overflows the 390px screen by ${over}px`);
  }
}

const quiz = await page.evaluate(() => {
  const out = []; let n = 0;
  for (const p of Object.values(DPS.patterns)) (p.quiz || []).forEach((q, i) => {
    n++;
    const o = q.options || [];
    const where = `${p.id} question ${i + 1}`;
    if (o.length < 3) out.push(`${where} has fewer than 3 options`);
    if (!(q.answer >= 0 && q.answer < o.length)) out.push(`${where} has an invalid answer index`);
    if (new Set(o.map(x => x.trim().toLowerCase())).size !== o.length) out.push(`${where} repeats an option`);
    const others = o.filter((_, k) => k !== q.answer).map(x => x.length);
    if (o[q.answer] && o[q.answer].length > 1.5 * Math.max(...others)) out.push(`${where}: the right answer is much longer than every other option, so it can be guessed`);
    if (!q.explain) out.push(`${where} has no explanation`);
  });
  return { out, n };
});
problems.push(...quiz.out);
await browser.close();

console.log(`Checked ${routes.length} pages, ${tabs} tabs and ${quiz.n} quiz questions.`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('All good.');
