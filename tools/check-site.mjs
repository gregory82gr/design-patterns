// Browser checks: opens every page and every tab on a phone-sized screen and fails on
// JavaScript errors, horizontal overflow or malformed quizzes. Every page is opened in a fresh tab state,
// as from a link, so a file that js/loader.js forgets to load shows up as an error.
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
// The first visit loads the app shell only: no content of any page.
const early = await page.evaluate(() => performance.getEntriesByType('resource').map(e => new URL(e.name).pathname).filter(p => p.endsWith('.js') && !/\/sw\.js$/.test(p)));
if (early.length > 8) problems.push(`Home loads ${early.length} scripts: ${early.join(', ')}`);
const routes = await page.evaluate(() => ['#/', '#/help', '#/about', '#/glossary', '#/index', ...Object.keys(DPS.challenges).map(id => `#/${id}/challenge`),
  ...DPS.sections.map(s => '#/' + s.id),
  ...DPS.sections.filter(s => s.id !== 'labs').map(s => `#/${s.id}/test`),
  ...Object.values(DPS.patterns).map(p => `#/${p.section}/${p.id}`)]);

// Four browser pages share the list of routes.
let tabs = 0;
const queue = routes.slice();
await Promise.all([page, ...await Promise.all([open(), open(), open()])].map(crawl));
async function crawl(page) {
 for (let r = queue.shift(); r; r = queue.shift()) {
  await page.evaluate(h => { history.replaceState(null, '', h); }, r);
  await page.reload();
  await page.waitForSelector('main h1', { timeout: 15000 }).catch(() => problems.push(`${r} did not open`));
  if (await page.$('main > [role=alert]')) problems.push(`${r} could not load its files`);
  const hrefs = await page.$$eval('.tab', ts => ts.map(t => t.getAttribute('href')));
  for (const t of hrefs.length ? hrefs : [r]) {
    await page.evaluate(h => { location.hash = h; }, t);
    await page.waitForFunction(() => !/Loading the code/.test(document.querySelector('main').innerText), null, { timeout: 10000 }).catch(() => problems.push(`${t} kept loading`));
    await page.waitForTimeout(120);
    tabs++;
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 1) problems.push(`${t} overflows the 390px screen by ${over}px`);
    const hidden = await page.$$eval('.tab-panel:not([hidden]) .learn > *', xs => xs.filter(x => !x.getClientRects().length || getComputedStyle(x).position === 'fixed').map(x => x.className));
    if (hidden.length) problems.push(`${t} hides a part of the page: ${hidden.join(', ')}`);
  }
 }
}

// The sidebar starts closed, sections and groups open one by one, and what is open survives navigation.
{
  const p = await open();
  await p.click('#menuBtn');
  if (await p.$('.sidebar details[open]')) problems.push('The sidebar does not start collapsed');
  const group = '.side-sec.c-violet .side-group';
  await p.click('.side-sec.c-violet > summary');
  if (await p.$(group + '[open]')) problems.push('Opening a section also opens its groups');
  if (await p.locator(group + ' .side-link').first().isVisible()) problems.push('A closed group shows its pages');
  await p.locator(group + ' > summary').first().click();
  await p.locator(group + ' .side-link').first().click();
  await p.waitForSelector(group + ' .side-link.active', { state: 'attached' });
  const opened = await p.$$eval('.sidebar details[open]', xs => xs.length);
  if (opened !== 2) problems.push(`After opening a page ${opened} sidebar parts are open, expected its section and group`);
  await p.click('#menuBtn');
  await p.locator(group + ' > summary').first().click();
  if (await p.locator(group + ' .side-link').first().isVisible()) problems.push('A sidebar group does not close');
  await p.close();
}

// The checks below look at the content of all pages at once.
const loadAll = () => page.evaluate(() => DPS.loader.load(DPS.loader.everything()));
await loadAll();
const stubs = await page.evaluate(() => Object.values(DPS.patterns).filter(p => p.stub).map(p => p.id));
if (stubs.length) problems.push(`no file registers ${stubs.join(', ')}`);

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

// Mixed test: ten different questions, a list of pages to read again, a saved score, and new questions the next time.
async function takeTest(sec) {
  const seen = [];
  for (let i = 0; i < 10; i++) {
    seen.push(await page.$$eval('.quiz .q, .quiz .q-code', xs => xs.map(x => x.textContent).join('\n'))); // some questions differ only in their code
    await page.click('.quiz .option');
    await page.click('.quiz-actions .btn');
  }
  const shown = parseInt(await page.textContent('.result .score'), 10);
  const saved = await page.evaluate(s => JSON.parse(localStorage.getItem('dps.progress.v1')).tests[s], sec);
  if (Math.round(saved.last * 100) !== shown || saved.best < saved.last) problems.push(`the ${sec} mixed test shows ${shown}% but saved ${JSON.stringify(saved)}`);
  if (shown < 100 && !await page.$('.test-review li a')) problems.push(`the ${sec} mixed test does not say what to read again`);
  return seen;
}
for (const sec of ['solid', 'gof']) {
  await page.evaluate(s => { location.hash = `#/${s}/test`; }, sec);
  await page.click('text=Start test');
  const first = await takeTest(sec);
  await page.click('text=New test');
  const second = await takeTest(sec);
  if (new Set([...first, ...second]).size !== 20) problems.push(`two ${sec} mixed tests in a row repeat a question`);
}

// Optional pages: a lesson links to the idea that continues it, and neither the progress counter nor the mixed test includes them.
{
  const count = () => page.$eval('.side-sec.c-violet .side-count', x => x.textContent);
  await page.evaluate(() => { location.hash = '#/ai/ai-similarity'; });
  await page.waitForSelector('.depth-links a');
  const before = await count();
  await page.click('.depth-links a');
  await page.waitForSelector('.lesson.depth');
  await page.waitForTimeout(250);
  const top = await page.$eval('#ai-math-vectors-c1', x => x.getBoundingClientRect().top);
  if (top < 0 || top > 200) problems.push(`the link to an idea under the hood stops ${Math.round(top)}px from it`);
  await page.evaluate(() => { location.hash = '#/ai/ai-math-vectors/quiz'; });
  await page.click('text=Start quiz');
  const n = await page.evaluate(() => DPS.patterns['ai-math-vectors'].quiz.length);
  for (let i = 0; i < n; i++) {
    const q = await page.textContent('.quiz .q');
    const right = await page.evaluate(t => { const x = DPS.patterns['ai-math-vectors'].quiz.find(y => t.includes(y.q)); return x.options[x.answer]; }, q);
    await page.locator('.quiz .option', { hasText: right }).first().click();
    await page.click('.quiz-actions .btn');
  }
  if (!await page.evaluate(() => JSON.parse(localStorage.getItem('dps.progress.v1')).quiz['ai-math-vectors'].best >= 0.8)) problems.push('the quiz of an optional page is not saved');
  if (await count() !== before) problems.push(`an optional page changed the progress from ${before} to ${await count()}`);
  const asked = await page.evaluate(() => DPS.sections.flatMap(s => s.groups.filter(g => g.optional).flatMap(g => g.patterns.map(p => p[0]))).filter(id => DPS.loader.filesFor({ view: 'test', section: 'ai' }).includes(DPS.pageFiles[id].src)));
  if (asked.length) problems.push(`the mixed test loads the optional ${asked.join(', ')}`);
}

// "Which pattern fits?" in rounds: every pattern is an answer, every wrong choice is explained, and a round can be played to the end.
await loadAll();
problems.push(...await page.evaluate(() => {
  const out = [];
  for (const sec of DPS.sections) {
    const rounds = DPS.challenges[sec.id] && DPS.challenges[sec.id].rounds;
    if (!rounds) continue;
    const pages = sec.groups.flatMap(g => g.patterns.map(p => p[0]));
    const all = rounds.flat(), answers = new Set(all.map(s => s.answer));
    for (const id of pages) if (DPS.patterns[id].kind !== 'lesson' && !answers.has(id)) out.push(`no ${sec.id} scenario has the answer ${id}`);
    rounds.forEach((round, r) => round.forEach((s, i) => {
      const where = `${sec.id} round ${r + 1}, scenario ${i + 1}`, wrong = Object.keys(s.not);
      if (wrong.length !== (r ? 3 : 2)) out.push(`${where} has ${wrong.length} wrong choices`);
      if (!s.q || !s.hint || !s.why || wrong.some(id => !s.not[id])) out.push(`${where} misses a text`);
      for (const id of [s.answer, ...wrong]) if (!pages.includes(id)) out.push(`${where} names ${id}, which is not in the section`);
      if (wrong.includes(s.answer)) out.push(`${where} has its answer among the wrong choices`);
    }));
  }
  return out;
}));
for (const sec of ['architectural', 'microservices']) {
  await page.evaluate(s => { location.hash = `#/${s}/challenge`; }, sec);
  await page.click('text=Start round 1');
  await page.click('text=Show a hint');
  if (!await page.isVisible('.q-hint p')) problems.push(`the ${sec} challenge shows no hint`);
  const n = await page.evaluate(s => DPS.challenges[s].rounds[0].length, sec);
  for (let i = 0; i < n; i++) {
    await page.click('.quiz .option');
    if (await page.$('.option.wrong') && (await page.$$('.feedback p')).length !== 2) problems.push(`the ${sec} challenge does not explain a wrong choice`);
    await page.click('.quiz-actions .btn');
  }
  const shown = parseInt(await page.textContent('.result .score'), 10);
  const saved = await page.evaluate(s => JSON.parse(localStorage.getItem('dps.progress.v1')).rounds[s + '-1'], sec);
  if (!saved || Math.round(saved.best * 100) !== shown) problems.push(`the ${sec} challenge shows ${shown}% but saved ${JSON.stringify(saved)}`);
  if (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) > 1) problems.push(`the result of the ${sec} challenge overflows the 390px screen`);
}

// Practice: every step can be finished, is saved, and a wrong move is explained.
{
  const store = id => page.evaluate(k => (JSON.parse(localStorage.getItem('dps.progress.v1')).practice || {})[k] || {}, id);
  const ids = await page.evaluate(() => Object.keys(DPS.pageFiles).filter(id => DPS.pageFiles[id].practice));
  for (const id of ids) {
    await page.evaluate(i => { location.hash = `#/${DPS.pageFiles[i].section}/${i}/practice`; }, id);
    await page.waitForSelector(`.tab.active[href$="/${id}/practice"]`);
    const steps = await page.evaluate(i => DPS.practice[i].map(s => ({ kind: s.kind, n: (s.missing || s.messages || s.items || s.solution || []).length, solution: s.solution })), id);
    for (const [i, s] of steps.entries()) {
      const box = page.locator('.tab-panel:not([hidden]) .pr-step').nth(i);
      if (!await box.evaluate(d => d.open)) await box.locator('summary').click();
      if (s.kind === 'draw' || s.kind === 'sequence') {
        const target = name => box.locator('.uml-node, .pr-life').and(page.locator(`[aria-label=${JSON.stringify(name)}]`));
        for (let k = 0; k < s.n; k++) {
          await box.locator('button', { hasText: 'Show me the next' }).click();
          const names = (await box.locator('.feedback b').allTextContents()).slice(-2);
          for (const name of names) await target(name).dispatchEvent('click');
          if (!await box.locator('.feedback.ok').count()) { problems.push(`${id}, step ${i + 1}: arrow ${k + 1} is not accepted (${names.join(' to ')})`); break; }
        }
      } else if (['sort', 'order', 'timeline', 'circuit'].includes(s.kind)) {
        for (let k = 0; k < s.n; k++) {
          await box.locator('button', { hasText: 'Show me the next' }).click();
          for (let taps = 0; taps < 4 && await box.locator('.tip').count(); taps++) await box.locator('.tip').first().click();
        }
      } else if (s.kind === 'gaps') await box.locator('button', { hasText: 'Show the answers' }).click();
      else { await box.locator('textarea').fill(s.solution); await box.locator('button', { hasText: 'Check' }).click(); }
      if (!(await store(id))[i]) problems.push(`${id}, step ${i + 1} can't be finished`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 1) problems.push(`${id}, practice step ${i + 1} overflows the 390px screen by ${over}px`);
    }
  }
  await page.evaluate(() => { location.hash = '#/gof/adapter/practice'; });
  const step = n => page.locator('.tab-panel:not([hidden]) .pr-step').nth(n);
  await page.waitForSelector('.tab.active[href$="/adapter/practice"]');
  await page.reload();
  await page.waitForSelector('.pr-step');
  if (await page.locator('.pr-step.done').count() !== 3) problems.push('finished practice steps are not remembered');
  await step(0).locator('.pr-arrow', { hasText: 'implements' }).click();
  await step(0).locator('.uml-node').nth(1).dispatchEvent('click');
  await step(0).locator('.uml-node').nth(2).dispatchEvent('click');
  if (!/other way/.test(await step(0).locator('.feedback').innerText())) problems.push('an arrow in the wrong direction is not explained');
  await step(2).locator('summary').click();
  await step(2).locator('textarea').fill('public class LogAdapter : ILog\n{');
  await step(2).locator('button', { hasText: 'Check' }).click();
  const said = await step(2).locator('.feedback').innerText();
  if (!/never closed/.test(said) || !/constructor/.test(said) || await step(2).locator('.pr-checks .ok').count() !== 1) problems.push(`an unfinished class is answered with "${said}"`);
}

// Progress transfer: export here, import on a second device that has its own progress, and keep the best of both.
{
  const PKEY = 'dps.progress.v1';
  const store = (p, progress, lab) => p.evaluate(([k, v, l]) => { localStorage.clear(); localStorage.setItem(k, JSON.stringify(v)); localStorage.setItem('dps-lab-cafe-1', JSON.stringify(l)); }, [PKEY, progress, lab]);
  const openTools = async p => { await p.goto(BASE + '#/help/transfer'); await p.reload(); await p.waitForSelector('button:text("Export progress")'); };
  await store(page, { visited: { srp: true, ocp: true }, quiz: { srp: { best: 1, last: 0.6, at: 200 }, ocp: { best: 0.4, last: 0.4, at: 100 }, dip: { best: 1 } }, tests: { solid: { best: 0.9, last: 0.9, at: 5 } }, rounds: { 'architectural-1': { best: 0.6, last: 0.6, at: 5 } }, practice: { srp: { 0: true, 1: true } }, challenge: 0.5, last: 'ocp' }, { 0: true, 1: false });
  await openTools(page);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:text("Export progress")')]);
  const file = await dl.path();
  const other = await (await browser.newContext()).newPage();
  other.on('pageerror', e => problems.push(`JS error on the second device: ${e.message}`));
  await other.goto(BASE);
  await store(other, { visited: { lsp: true }, quiz: { srp: { best: 0.8, last: 0.8, at: 100 }, ocp: { best: 0.8, last: 0.8, at: 300 } }, rounds: { 'architectural-1': { best: 1, last: 1, at: 9 } }, practice: { srp: { 1: true, 2: true } }, challenge: 0.7, last: 'lsp' }, { 1: true });
  await openTools(other);
  const load = async payload => { await other.setInputFiles('input[type=file]', payload); await other.waitForFunction(() => document.querySelector('.transfer-status').textContent); const t = await other.textContent('.transfer-status'); await other.evaluate(() => { document.querySelector('.transfer-status').textContent = ''; }); return t; };
  const state = () => other.evaluate(k => JSON.stringify([JSON.parse(localStorage.getItem(k)), JSON.parse(localStorage.getItem('dps-lab-cafe-1'))]), PKEY);
  const bad = await load({ name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  if (!bad.startsWith('This is not a progress file')) problems.push(`importing a wrong file says "${bad}"`);
  const said = await load(file);
  const [p, lab] = JSON.parse(await state());
  const want = { practice: '0,1,2', visited: 'lsp,ocp,srp', srp: '1/0.6', ocp: '0.8/0.8', dip: 1, solid: 0.9, round: 1, challenge: 0.7, last: 'lsp', lab: 'true,true' };
  const got = { practice: Object.keys((p.practice || {}).srp || {}).join(), visited: Object.keys(p.visited).filter(x => p.visited[x]).sort().join(), srp: `${p.quiz.srp.best}/${p.quiz.srp.last}`, ocp: `${p.quiz.ocp.best}/${p.quiz.ocp.last}`, dip: p.quiz.dip && p.quiz.dip.best, solid: p.tests.solid && p.tests.solid.best, round: p.rounds && p.rounds['architectural-1'].best, challenge: p.challenge, last: p.last, lab: `${lab[0]},${lab[1]}` };
  if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(`importing progress gave ${JSON.stringify(got)} instead of ${JSON.stringify(want)}`);
  if (said !== 'Imported: 1 more page completed and 2 better scores.') problems.push(`importing progress says "${said}"`);
  const before = await state();
  const again = await load(file);
  if (!again.startsWith('Nothing to add') || await state() !== before) problems.push(`importing the same file twice changes something ("${again}")`);
}

// A page that is not saved yet and cannot be loaded says so, and opens when the connection is back.
{
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  const p = await ctx.newPage();
  await p.goto(BASE);
  await ctx.setOffline(true);
  await p.evaluate(() => { location.hash = '#/gof/observer/quiz'; });
  await p.waitForSelector('main > [role=alert]', { timeout: 5000 }).catch(() => problems.push('a page that cannot be loaded shows no message'));
  await ctx.setOffline(false);
  await p.waitForSelector('text=Start quiz', { timeout: 5000 }).catch(() => problems.push('a page that could not be loaded does not open when the connection is back'));
  await ctx.close();
}

// After one visit the whole app works offline, also the pages that were never opened.
{
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  p.on('pageerror', e => problems.push(`JS error offline: ${e.message}`));
  await p.goto(BASE);
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 }).catch(() => problems.push('the service worker did not save the app'));
  await ctx.setOffline(true);
  await p.reload();
  for (const [hash, text] of [['#/quantum/q-circuit-cutting', 'Under the hood'], ['#/gof/observer/without', 'Change requests'], ['#/labs/cafe-1/refactor', 'Refactor']]) {
    await p.evaluate(h => { location.hash = h; }, hash);
    await p.waitForSelector(`main >> text=${text}`, { timeout: 5000 }).catch(() => problems.push(`${hash} does not open offline`));
  }
  await p.evaluate(() => { location.hash = '#/'; });
  await p.keyboard.press('Control+k');
  await p.keyboard.type('barren plateau');
  await p.waitForSelector('.search-hit[href="#/glossary/barren-plateau"]', { timeout: 10000 }).catch(() => problems.push('search does not find a glossary term offline'));
  await ctx.close();
}

// Opening animation: once per visit, only a fade on a refresh, a tap skips it, and nothing moves when animations are off.
{
  const playing = p => p.evaluate(() => document.documentElement.classList.contains('intro-play'));
  const visit = async (motion, wait = 'commit') => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: motion });
    const p = await ctx.newPage();
    p.on('pageerror', e => problems.push(`JS error in the opening animation: ${e.message}`));
    await p.goto(BASE, { waitUntil: wait });
    return p;
  };
  const p = await visit('no-preference');
  await p.waitForSelector('#intro', { timeout: 5000 }).catch(() => problems.push('the opening animation does not play on a visit'));
  await p.waitForFunction(() => !document.querySelector('#intro'), null, { timeout: 5000 }).catch(() => problems.push('the opening animation does not leave'));
  await p.reload();
  if (await playing(p) || await p.$('#intro')) problems.push('the opening animation plays again on a refresh');
  await p.context().close();

  const s = await visit('no-preference');
  await s.waitForSelector('#intro');
  // Hold the animation still, so that only the tap can end it.
  const skipped = await s.evaluate(() => {
    const intro = document.querySelector('#intro');
    intro.getAnimations().forEach(a => a.pause());
    intro.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    return new Promise(r => setTimeout(() => r(!document.querySelector('#intro')), 1000));
  });
  if (!skipped) problems.push('a tap does not skip the opening animation');
  await s.context().close();

  // A slow press outlives the animation: it must not open the link of Home that lies below the finger.
  const h = await visit('no-preference', 'load');
  const at = await h.evaluate(() => {
    document.querySelector('#intro').getAnimations().forEach(a => { a.currentTime = 300; });
    const q = document.querySelector('.hero-actions a').getBoundingClientRect();
    return [q.x + q.width / 2, q.y + q.height / 2];
  });
  const cdp = await h.context().newCDPSession(h);
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at[0], y: at[1] }] });
  await h.waitForTimeout(350);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await h.waitForTimeout(300);
  if (new URL(h.url()).hash) problems.push(`a slow tap on the opening animation opens ${new URL(h.url()).hash}`);
  await h.context().close();

  const r = await visit('reduce', 'domcontentloaded');
  if (await playing(r) || await r.$('#intro')) problems.push('the opening animation plays when animations are turned off');
  await r.context().close();
}

await loadAll(); // the page was reloaded above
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
