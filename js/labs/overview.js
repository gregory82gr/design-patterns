/* Overview of the Labs section (shown on #/labs). */
DPS.theory = DPS.theory || {};
DPS.theory.labs = [
  {
    title: 'Why labs',
    html: `<p>Reading about a pattern and recognizing it in a quiz are the first two steps. The third is the one that sticks: <b>inheriting code that hurts, deciding which pattern helps, and changing the code without breaking it</b>. That is what a developer actually does on the job, and it is what these labs train.</p>
<p>Each lab is a small company with a codebase and a stream of change requests. Nothing is a toy exercise in isolation: every sprint builds on the previous one, so a shortcut you take in sprint 2 costs you in sprint 4, exactly as it would at work.</p>
<p>The patterns are not announced up front as \u201Cnow implement Strategy\u201D. The ticket describes a business need; the Diagnose tab helps you find what is wrong; the pattern is the answer you reach, not the question you start with.</p>`
  },
  {
    title: 'How a sprint works',
    html: `<p>Every sprint page has six tabs, in the order you should use them:</p>
<ol>
<li><b>Brief</b>: the ticket from the business, its acceptance criteria and constraints, and the commands to get the code.</li>
<li><b>Diagnose</b>: the code you inherit, with its smells marked when you ask for them, and questions to answer before designing.</li>
<li><b>Design</b>: the target design as an interactive UML diagram, the decisions behind it with the alternatives that were rejected, and hints that you open one at a time.</li>
<li><b>Refactor</b>: a sequence of small, safe steps, the mistakes students typically make, and the reference solution behind a reveal.</li>
<li><b>Tests</b>: the spec, test by test, how to go from red to green, and one test for you to write yourself.</li>
<li><b>Reflect</b>: questions that look back, a senior developer\u2019s review of typical submissions, and an honest self-check that completes the sprint.</li>
</ol>`
  },
  {
    title: 'The code: real .NET solutions',
    html: `<p>Every sprint has a folder in the repository, under <code>labs/</code>, with two complete .NET 8 solutions:</p>
<ul>
<li><code>starter/</code>: where you work. It contains the code you inherit and two test projects.</li>
<li><code>solution/</code>: the reference solution. It is the next sprint\u2019s starter, so you can always continue from a clean base.</li>
</ul>
<p>The two test projects have different jobs:</p>
<ul>
<li><code>*.Tests</code> is the <b>regression suite</b>: characterization tests plus the specs of all earlier sprints. It is green when you start and must stay green.</li>
<li><code>*.Spec</code> is <b>this sprint\u2019s specification</b>. On the starter it is red: usually it does not even compile, because it uses types you have not created yet. The compiler errors are your to-do list.</li>
</ul>
<p>You need the .NET 8 SDK (or later) and any editor: Visual Studio, Rider or VS Code with the C# Dev Kit. Clone the repository, open a sprint\u2019s <code>starter/</code> folder and run <code>dotnet test</code>.</p>
<p>Not sure you are ready? The <b>Practice</b> tab of the pattern pages, for example <a href="#/gof/strategy/practice">Strategy</a> for Lab 1 or <a href="#/microservices/outbox/practice">Outbox</a> for Lab 3, lets you write one small class at a time, right here in the browser.</p>`
  },
  {
    title: 'The difficulty curve',
    html: `<p>The five projects are deliberately uneven, and the support you get shrinks as you go:</p>
<ul>
<li><b>Lab 1, Brew & Byte (junior, difficulty 2\u20136).</b> One project, classes and interfaces, SOLID and five classic GoF patterns. The tickets name every behavior and the hints are generous.</li>
<li><b>Lab 2, Quill (intermediate, difficulty 5\u20138).</b> Recursive structures, double dispatch, undo. The spec names the public API but not the design; fewer hints.</li>
<li><b>Lab 3, Northwind (advanced, difficulty 7\u201310).</b> Several projects in one solution, architecture tests, messages that can be lost or duplicated, failures on purpose. The spec tests behavior at the boundary only. You design everything inside.</li>
<li><b>Lab 4, Lumen (advanced, difficulty 6\u201310).</b> A support assistant built on a language model: prompts, structured output, RAG, a tool-using agent, evaluations. The model is a fake you script, so every test is exact. It builds on the AI Patterns section the way the others build on the patterns.</li>
<li><b>Lab 5, Qubit lab (advanced, difficulty 6\u201310).</b> A quantum simulator in C#: complex amplitudes, registers, circuits as data, algorithm modules, noise and a hybrid loop. The tests state physics; randomness comes through an interface, so they are exact. It builds on the Quantum Patterns section.</li>
</ul>
<p>Expect the jump between projects to feel like a shock. That is intentional: it is the same jump as from a course to a first job, and from a first job to a system with several services. Take the hints when you need them; the time you spend stuck is part of the learning, up to a point.</p>`
  },
  {
    title: 'Rules of the game',
    html: `<ul>
<li><b>The tests are the specification.</b> Do not edit a spec test to make it pass. If you think a test is wrong, write down why; that is a conversation you would have with the product owner.</li>
<li><b>Keep the regression suite green.</b> Run it after every small step. If it goes red, undo the step rather than debug forward.</li>
<li><b>Changing a golden master is a decision.</b> Sometimes a ticket changes behavior that an old test recorded. Change that test deliberately, with a comment that names the ticket.</li>
<li><b>Try before you peek.</b> Open the reference solution after your Spec is green, or after a real attempt. Comparing two working solutions teaches more than copying one.</li>
<li><b>Commit small.</b> One branch per sprint, one commit per refactoring step.</li>
</ul>`
  }
];
