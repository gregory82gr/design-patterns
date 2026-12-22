// Checks the content of the Practice tab (js/practice/*.js). Run from the repository root:
//   node tools/check-exercises.mjs                 every step is complete and can be solved
//   node tools/check-exercises.mjs --emit <dir>    also writes all of its C# as one project; then: dotnet build <dir>
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const ctx = vm.createContext({ console, matchMedia: () => ({ matches: false }), document: { getElementById: () => null, addEventListener() {} } });
ctx.window = ctx;
const run = file => vm.runInContext(readFileSync(`js/${file}.js`, 'utf8'), ctx, { filename: `js/${file}.js` });
['catalog', 'pages', 'loader', 'engine'].forEach(run);
ctx.DPS.loader.everything().filter((f, i, all) => all.indexOf(f) === i).forEach(run);
const { DPS } = ctx, kit = DPS.practiceKit;

const problems = [], code = [];
let steps = 0;
for (const id of readdirSync('js/practice').map(n => n.replace(/\.js$/, ''))) {
  const p = DPS.patterns[id], list = DPS.practice[id];
  if (!p || !list) { problems.push(`js/practice/${id}.js does not belong to a page or registers no steps`); continue; }
  list.forEach((s, i) => {
    steps++;
    const fail = msg => problems.push(`${id}, step ${i + 1}: ${msg}`);
    const cs = (what, src) => code.push(`// ${id}, step ${i + 1}: ${what}\nnamespace P${code.length}\n{\n${src.trim()}\n}\n`);
    if (!s.task) fail('no task');
    if (s.kind === 'draw') {
      const uml = kit.diagram(s, p);
      if (!uml) return fail('no diagram');
      if (!s.missing.length) fail('nothing to draw');
      for (const m of [...s.missing, ...Object.keys(s.why || {})]) if (!uml.edges.some(e => e.id === m)) fail(`the diagram has no edge ${m}`);
      for (const m of Object.keys(s.why || {})) if (!s.missing.includes(m)) fail(`explains ${m}, which is not missing`);
      for (const e of uml.edges) for (const end of [e.from, e.to]) if (!uml.nodes.some(n => n.id === end)) fail(`edge ${e.id} leads to the missing box ${end}`);
      if (s.palette) for (const e of uml.edges.filter(x => s.missing.includes(x.id))) if (!s.palette.some(x => x[0] === e.pick)) fail(`edge ${e.id} can't be picked`);
      if (s.palette && s.palette.length > 1) for (const e of uml.edges.filter(x => s.missing.includes(x.id))) if (!e.hint) fail(`edge ${e.id} has no hint`);
      for (const n of uml.nodes) if (!(n.say || n.title)) fail(`box ${n.id} has no name`);
      if (s.code) cs('code to read', s.code);
    } else if (s.kind === 'sequence') {
      const ids = s.lifelines.map(l => l[0]), texts = s.messages.map(m => m[2]);
      if (new Set(texts).size !== texts.length) fail('two messages have the same text');
      for (const [a, b] of s.messages) if (!ids.includes(a) || !ids.includes(b)) fail(`no lifeline ${a} or ${b}`);
      if (s.code) cs('code to read', s.code);
    } else if (s.kind === 'gaps') {
      if (kit.gapCount(s) !== s.hints.length) fail(`${kit.gapCount(s)} gaps but ${s.hints.length} hints`);
      if (!s.notation) cs('gaps', kit.filled(s));
    } else if (s.kind === 'write') {
      if (s.checks.some(c => c.length !== 3 || !(c[1] && c[1].test))) fail('a check needs a text, a regular expression and a hint');
      const ok = kit.passes(s, s.solution);
      ok.forEach((o, k) => { if (!o) fail(`its own solution fails the check "${s.checks[k][0]}"`); });
      if (kit.brackets(s.solution)) fail(`solution: ${kit.brackets(s.solution)}`);
      if (kit.brackets(s.start)) fail(`start: ${kit.brackets(s.start)}`);
      if (kit.passes(s, s.start).every(Boolean)) fail('the text to start from already passes');
      cs('write', `${s.given || ''}\n${s.solution}`);
    } else fail(`unknown kind ${s.kind}`);
  });
}

const at = process.argv.indexOf('--emit');
if (at > 0) {
  const dir = process.argv[at + 1];
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'Practice.csproj'), '<Project Sdk="Microsoft.NET.Sdk.Web">\n  <PropertyGroup>\n    <TargetFramework>net8.0</TargetFramework>\n    <OutputType>Library</OutputType>\n    <Nullable>enable</Nullable>\n    <ImplicitUsings>enable</ImplicitUsings>\n  </PropertyGroup>\n</Project>\n');
  writeFileSync(join(dir, 'Practice.cs'), 'using System.Collections;\nusing System.ComponentModel;\nusing Microsoft.AspNetCore.Mvc;\n\n' + code.join('\n'));
}
console.log(`Checked ${steps} practice steps, ${code.length} pieces of C#.`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
