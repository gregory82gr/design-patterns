// Static checks that need no browser: the offline precache list and the lab code bundles.
// Run from the repository root: node tools/check-static.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { buildPages } from './build-pages.mjs';

let failed = 0;
const fail = msg => { failed++; console.error('FAIL ' + msg); };
const walk = dir => readdirSync(dir).flatMap(n => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? (n === 'bin' || n === 'obj' ? [] : walk(p)) : [p];
});

// 1. Every app file is in the service worker precache, and every precached file exists.
const sw = readFileSync('sw.js', 'utf8');
const assets = new Set([...sw.matchAll(/'\.\/([^']*)'/g)].map(m => m[1]).filter(Boolean));
const html = readFileSync('index.html', 'utf8');
const referenced = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map(m => m[1]);
const appFiles = [...walk('js'), ...walk('css')].map(p => p.replace(/\\/g, '/'));
for (const f of appFiles) if (!assets.has(f)) fail(`${f} is not in sw.js ASSETS, so it will not work offline`);
for (const f of assets) { try { statSync(f); } catch { fail(`sw.js precaches ${f}, which does not exist`); } }

// js/pages.js is up to date, and every script is loaded by index.html, by js/loader.js or by the Labs.
if (readFileSync('js/pages.js', 'utf8') !== buildPages()) fail('js/pages.js is out of date: run node tools/build-pages.mjs');
const ctx = vm.createContext({});
ctx.window = ctx;
for (const f of ['catalog', 'pages', 'loader']) vm.runInContext(readFileSync(`js/${f}.js`, 'utf8'), ctx);
const onDemand = new Set(ctx.DPS.loader.everything().map(f => `js/${f}.js`));
const labCode = f => /^js\/labs\/code-[a-z]+\.js$/.test(f);
for (const f of appFiles.filter(f => f.endsWith('.js'))) if (!referenced.includes(f) && !onDemand.has(f) && !labCode(f)) fail(`${f} is not loaded by index.html or js/loader.js`);
for (const f of onDemand) if (!appFiles.includes(f)) fail(`js/loader.js loads ${f}, which does not exist`);
const shell = [...sw.match(/const SHELL = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m => `js/${m[1]}.js`);
if (String(shell) !== String(referenced.filter(f => f.endsWith('.js')))) fail('SHELL in sw.js is not the list of scripts in index.html');

// 2. The C# shown in the Labs tabs is the C# in labs/ (js/labs/code-*.js is generated from it).
const projects = { cafe: 'labs/01-cafe', quill: 'labs/02-quill', shop: 'labs/03-shop', assistant: 'labs/04-assistant', qubit: 'labs/05-qubit' };
for (const [proj, dir] of Object.entries(projects)) {
  const DPS = {};
  new Function('DPS', readFileSync(`js/labs/code-${proj}.js`, 'utf8'))(DPS);
  const contents = new Set(Object.values(DPS.labCode[proj].files));
  const sources = walk(dir).filter(p => p.endsWith('.cs'));
  const stale = sources.filter(p => !contents.has(readFileSync(p, 'utf8')));
  if (stale.length) fail(`js/labs/code-${proj}.js is out of date for ${stale.length} file(s), e.g. ${stale[0]}`);
  else console.log(`ok   ${proj}: ${sources.length} C# files match the app`);
}

console.log(`ok   ${appFiles.length} app files, ${assets.size} precached`);
if (failed) { console.error(`${failed} problem(s)`); process.exit(1); }
