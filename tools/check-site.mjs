// Browser checks: opens every page and every tab on a phone-sized screen and fails on
// JavaScript errors, horizontal overflow or malformed quizzes.
// Serve the repository root first (python3 -m http.server 8080), then: node tools/check-site.mjs
import { chromium } from 'playwright';

const BASE = process.env.SITE_URL || 'http://localhost:8080/';
const problems = [];
const browser = await chromium.launch();
const open = async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', e => problems.push(`JS error on ${page.url()}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`Console error on ${page.url()}: ${m.text()}`); });
  await page.goto(BASE);
  await page.waitForFunction(() => window.DPS && DPS.patterns && Object.keys(DPS.patterns).length > 0);
  return page;
};
const page = await open();
const routes = await page.evaluate(() => ['#/', '#/help', '#/about', '#/glossary', '#/index', '#/gof/challenge', '#/solid/challenge',
  ...DPS.sections.map(s => '#/' + s.id),
  ...Object.values(DPS.patterns).map(p => `#/${p.section}/${p.id}`)]);

// Four browser pages share the list of routes.
let tabs = 0;
const queue = routes.slice();
await Promise.all([page, ...await Promise.all([open(), open(), open()])].map(crawl));
async function crawl(page) {
 for (let r = queue.shift(); r; r = queue.shift()) {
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
}

// Search: well-known words must lead to their page, Ctrl+K must work, and the index must be complete.
problems.push(...await page.evaluate(() => {
  const out = [];
  const expect = { SRP: '#/solid/srp', 'pub/sub': '#/gof/observer', singelton: '#/gof/singleton', 'visitor pattern': '#/gof/visitor', retry: '#/microservices/retry', rag: '#/ai/ai-rag', grover: '#/quantum/q-amplification', cafe: '#/labs/lab-cafe' };
  for (const [q, href] of Object.entries(expect)) {
    const top = DPS.search.query(q).list.slice(0, 3).map(r => r.e.href);
    if (!top.includes(href)) out.push(`searching "${q}" does not put ${href} in the first three results (${top.join(', ')})`);
  }
  for (const p of Object.values(DPS.patterns)) if (!DPS.search.query(DPS.findCatalogEntry(p.id).name).list.some(r => r.e.href === `#/${p.section}/${p.id}`)) out.push(`search does not find ${p.id} by its name`);
  return out;
}));
// Glossary: ids are unique (links open the first match) and every reference leads somewhere.
problems.push(...await page.evaluate(() => {
  const out = [], ids = new Set();
  for (const t of DPS.glossary) { if (ids.has(t.id)) out.push(`two glossary terms share the id "${t.id}"`); ids.add(t.id); }
  for (const t of DPS.glossary) {
    for (const id of [...t.see, ...[...t.def.matchAll(/\[\[([^\]|]+)/g)].map(m => m[1])]) if (!ids.has(id)) out.push(`glossary term ${t.id} links to the missing term ${id}`);
    for (const id of [...t.patterns, ...[...t.def.matchAll(/\{\{([^}|]+)/g)].map(m => m[1])]) if (!DPS.patterns[id]) out.push(`glossary term ${t.id} links to the missing page ${id}`);
  }
  return out;
}));
await page.evaluate(() => { location.hash = '#/index'; });
await page.waitForTimeout(150);
const missing = await page.evaluate(() => Object.values(DPS.patterns).filter(p => !document.querySelector(`.index-list a[href="#/${p.section}/${p.id}"]`)).map(p => p.id));
if (missing.length) problems.push(`the index does not list ${missing.join(', ')}`);
await page.keyboard.press('Control+k');
await page.keyboard.type('circuit breaker');
await page.keyboard.press('Enter');
await page.waitForTimeout(150);
if (!page.url().endsWith('#/microservices/circuit-breaker')) problems.push(`Ctrl+K, "circuit breaker", Enter opened ${page.url()}`);

// Install: the button is visible without a browser prompt and explains the steps; with a prompt it opens it.
await page.evaluate(() => { location.hash = '#/'; window.dpsInstallPrompt = null; });
await page.waitForTimeout(150);
if (!await page.isVisible('#installBtn')) problems.push('the Install button is not visible in the top bar');
else {
  await page.click('#installBtn');
  if (!await page.isVisible('.install-dlg')) problems.push('Install shows no steps when the browser has no prompt');
  await page.keyboard.press('Escape');
  const prompted = await page.evaluate(() => {
    let n = 0;
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = async () => { n++; };
    dispatchEvent(e);
    document.querySelector('#installBtn').click();
    return n === 1 && !document.querySelector('.install-dlg').open;
  });
  if (!prompted) problems.push('Install does not open the prompt of the browser');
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
