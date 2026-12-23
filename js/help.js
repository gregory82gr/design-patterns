/* Help content. Each section has an id used as #/help/<id>; the header help button opens the section for the current page. */
window.DPS = window.DPS || {};

DPS.help = [
  { id: 'start', icon: '\u2726', title: 'Getting started', html: `
<p><b>Design Patterns School</b> teaches software design patterns in depth, with modern C# (.NET 8+) and diagrams you can watch run. It is free, works offline and keeps your progress only on this device.</p>
<h3>A suggested path</h3>
<ol class="path">
  <li><a href="#/uml"><b>UML diagrams</b></a>: the visual language the rest of the app uses. Learn to read class and sequence diagrams first; come back for the others when you need them.</li>
  <li><a href="#/solid"><b>SOLID principles</b></a>: the five ideas that explain <em>why</em> patterns look the way they do. Start here if patterns feel like magic.</li>
  <li><a href="#/gof"><b>Gang of Four</b></a>: the 23 classic object-oriented patterns, grouped into creational, structural and behavioral.</li>
  <li><a href="#/architectural"><b>Architectural patterns</b></a>: how whole applications are structured (MVC, MVVM, Clean, Hexagonal, CQRS ...).</li>
  <li><a href="#/microservices"><b>Microservices</b></a>: keeping distributed systems consistent and resilient (sagas, outbox, retries, circuit breakers, caching ...).</li>
  <li><a href="#/ai"><b>AI Patterns</b></a>: five levels, from how a language model works to RAG, agents and running them in production. It starts from zero and can be read on its own.</li>
  <li><a href="#/quantum"><b>Quantum Patterns</b></a>: five levels, from a single qubit to the recognized patterns of quantum software. No physics background needed; it can also be read on its own.</li>
  <li><a href="#/labs"><b>Labs</b></a>: five real .NET projects in sprints. Do each one after the sections it uses; Lab 4 comes after the AI levels, Lab 5 after the quantum levels.</li>
</ol>
<p>The <a href="#/">Home</a> page shows these as three <b>learning paths</b>, design patterns, AI and quantum, with your progress on each step. A step opens the next page you haven\u2019t completed.</p>
<p>You don\u2019t have to follow the order. Every page links to the related principles, patterns and <a href="#/glossary">glossary</a> terms, so you can jump to whatever you need. To go straight to a topic, press <kbd>Ctrl</kbd> <kbd>K</kbd> and <a href="#/help/search">search</a>, or open the <a href="#/index">index</a>.</p>
<h3>Studying one pattern (about 20 minutes)</h3>
<ol>
  <li>Read the <b>Learn</b> tab: the general introduction first, then the principle diagram, then the real-world example.</li>
  <li>Open <b>Without the pattern</b> and go through the change requests. Seeing the problem hurt is what makes the solution stick.</li>
  <li>Run the <b>Interactive lab</b>. Change the scenario and run it again until you can predict each step.</li>
  <li>Do the short exercises in <b>Practice</b>. There is no score, so try things.</li>
  <li>Take the <b>Quiz</b>. With 80% or more the pattern is marked complete with a \u2713.</li>
</ol>` },

  { id: 'new', icon: '\u2605', title: 'What\u2019s new', html: `
<h3>Version 3.40 (December 2026): under the hood of Quantum</h3>
<ul>
  <li><a href="#/quantum"><b>Quantum Patterns</b></a> now has the same optional last part as AI, <b>Under the hood</b>, in nine pages: <a href="#/quantum/q-math-space">the space a qubit lives in</a>, <a href="#/quantum/q-math-measure">measurement and collapse</a>, <a href="#/quantum/q-math-gates">gates as matrices</a>, <a href="#/quantum/q-math-bell">Bell\u2019s test</a>, <a href="#/quantum/q-math-teleport">teleportation</a>, <a href="#/quantum/q-math-grover">the geometry of Grover</a>, <a href="#/quantum/q-math-shor">Shor</a>, <a href="#/quantum/q-math-security">security today and tomorrow</a>, and <a href="#/quantum/q-math-noise">noise and energy</a>.</li>
  <li>One example runs through all of them, the arrow at 30\u00B0 from the first lesson. The lessons link to the ideas that continue them.</li>
  <li>The pages say what is settled in quantum physics and what is still discussed. The security page shows the state of the standards in December 2026.</li>
  <li>As in AI, they are optional: they don\u2019t count in your progress and the mixed test doesn\u2019t ask about them.</li>
  <li>The menu is shorter: the groups inside each section now open and close too, and everything starts closed. Press a name to open it.</li>
</ul>
<h3>Version 3.39 (December 2026): under the hood of AI</h3>
<ul>
  <li><a href="#/ai"><b>AI Patterns</b></a> has an optional last part, <b>Under the hood</b>, with the math behind its lessons: <a href="#/ai/ai-math-vectors">vectors and matrices</a>, <a href="#/ai/ai-math-probability">probability</a>, <a href="#/ai/ai-math-attention">attention</a>, <a href="#/ai/ai-math-learning">loss and gradient descent</a>, <a href="#/ai/ai-math-backprop">backpropagation</a>, and <a href="#/ai/ai-math-search">search and statistics</a>.</li>
  <li>Every idea starts from a question that a lesson left open, then gives a picture, the formula and an example with small numbers. The lessons link to the ideas that continue them.</li>
  <li>Nothing else needs the optional pages. They don\u2019t count in your progress, and the mixed test doesn\u2019t ask about them.</li>
  <li>Fixed: since version 3.34.1 the <b>Introduction</b> at the top of the pages was hidden by the opening animation. It is back on every page.</li>
</ul>
<h3>Version 3.38 (December 2026): from monolith to services</h3>
<ul>
  <li><a href="#/microservices"><b>Microservices</b></a> has a new first lesson, <a href="#/microservices/monolith-to-services"><b>From monolith to services</b></a>. A shop starts as one program, grows and is split. You see what gets better, what gets worse, and when it is wiser not to split.</li>
  <li>It ends with a map from each new problem to the pattern that solves it, so you know why every page of the section is there. It has a <a href="#/microservices/monolith-to-services/practice">Practice</a> tab and a quiz, and the section overview has a short summary.</li>
  <li>Every microservices pattern now has a part called <b>In a monolith</b>. It says why one program doesn\u2019t need the pattern, or when it does, with a few lines of C#. See <a href="#/microservices/saga-orchestration">Saga</a>, which one database makes unnecessary, and <a href="#/microservices/cache-aside">Cache-Aside</a>, which is useful everywhere.</li>
</ul>
<h3>Version 3.37 (December 2026): practice for every UML diagram</h3>
<ul>
  <li>The last six UML diagrams now have a <a href="#/help/practice">Practice</a> tab: <a href="#/uml/uml-composite/practice">composite structure</a>, <a href="#/uml/uml-component/practice">component</a>, <a href="#/uml/uml-deployment/practice">deployment</a>, <a href="#/uml/uml-profile/practice">profile</a>, <a href="#/uml/uml-timing/practice">timing</a> and <a href="#/uml/uml-interaction-overview/practice">interaction overview</a>.</li>
  <li>They are easy and need only taps. In the timing diagram you draw the line yourself, one stretch of time after the other.</li>
</ul>
<h3>Version 3.36 (December 2026): easy practice for AI and Quantum</h3>
<ul>
  <li>Every lesson of <b>AI Patterns</b> and <b>Quantum Patterns</b>, except the checkpoints, now has a <a href="#/help/practice">Practice</a> tab. Start with <a href="#/quantum/q-gates/practice">Gates</a> or with <a href="#/ai/ai-llm/practice">What is a language model?</a></li>
  <li>Almost all of these steps need only taps: put things in groups or in order, choose words for the gaps, and build small quantum circuits while you watch the chances change.</li>
</ul>
<h3>Version 3.35 (December 2026): what each section covers</h3>
<ul>
  <li><a href="#/architectural"><b>Architectural</b></a>, <a href="#/microservices"><b>Microservices</b></a>, <a href="#/ai"><b>AI Patterns</b></a> and <a href="#/quantum"><b>Quantum Patterns</b></a> are parts of very large fields. Each overview now opens with a short box: what you will learn, what we leave out, and what to read next.</li>
</ul>
<h3>Version 3.34 (December 2026): practice for whole systems</h3>
<ul>
  <li>Every page of <b>Architectural</b> and <b>Microservices</b> now has a <a href="#/help/practice">Practice</a> tab too. Start with <a href="#/architectural/mvc/practice">MVC</a> or with the <a href="#/microservices/api-gateway/practice">API Gateway</a>.</li>
  <li>The code stays small: a dictionary plays the cache and a list plays the outbox, so you can write the idea of a pattern in a few lines before you meet the real libraries.</li>
</ul>
<h3>Version 3.33 (December 2026): practice before the Labs</h3>
<ul>
  <li>A new <b>Practice</b> tab on all the SOLID pages, the 23 Gang of Four patterns and eight UML diagrams: draw the arrows, fill the gaps in a small piece of C#, then write a small class yourself. Start with the <a href="#/uml/uml-class/practice">class diagram</a> or with <a href="#/gof/strategy/practice">Strategy</a>.</li>
  <li>There is no score and mistakes are not counted. Every step can show you the way. See <a href="#/help/practice">how it works</a>.</li>
</ul>
<h3>Version 3.32 (December 2026): which pattern fits?</h3>
<ul>
  <li><b>Which pattern fits?</b> now exists for <a href="#/architectural/challenge">Architectural</a> and <a href="#/microservices/challenge">Microservices</a> too. Each has three rounds of seven real situations: one clear clue, close neighbors, and weigh it up.</li>
  <li>Every situation has a hint, and a wrong answer tells you why your choice doesn\u2019t fit as well as which one does. At the end you see which pages to read again.</li>
</ul>
<h3>Version 3.31 (December 2026): dependency injection and aggregates</h3>
<ul>
  <li><a href="#/solid/dependency-injection"><b>Dependency injection and lifetimes</b></a> closes the SOLID section. It shows how a class receives what it needs, and when an object should be transient, scoped or singleton. Read it before Gang of Four.</li>
  <li><a href="#/architectural/aggregates"><b>Aggregates: who guards the rules?</b></a> comes between Layered and Clean. It explains invariants, the aggregate root and its boundary, which the patterns after it use.</li>
  <li>Each lesson has five short ideas, small tools to try and a quiz.</li>
</ul>
<h3>Version 3.30 (December 2026): messaging basics</h3>
<ul>
  <li>A new lesson in Microservices, <a href="#/microservices/messaging-basics"><b>Messaging basics</b></a>, comes just before Transactional Outbox. It explains brokers, queues, topics and acknowledgements from zero, and shows why a message can arrive twice.</li>
  <li>It has four small tools to try, five short ideas and a quiz. Read it before the messaging patterns and the sagas.</li>
</ul>
<h3>Version 3.29 (December 2026): from easy to hard</h3>
<ul>
  <li>The <a href="#/gof"><b>Gang of Four</b></a> patterns are no longer in alphabetical order. Each family starts with its easiest pattern and ends with its hardest, and patterns that build on each other follow each other.</li>
  <li><a href="#/microservices"><b>Microservices</b></a> now starts with the API gateway and simple timeouts. The sagas come after the messaging patterns they need.</li>
  <li>The Gang of Four quizzes no longer ask about patterns you haven\u2019t met yet, and three small mistakes in the AI lessons are fixed. Your progress stays as it was.</li>
</ul>
<h3>Version 3.28 (December 2026): how often each pattern is used</h3>
<ul>
  <li>The <a href="#/gof"><b>Gang of Four overview</b></a> has a new table: the percentage of developers who have used each of the 23 patterns, from a published survey, with notes on how far to trust the numbers.</li>
</ul>
<h3>Version 3.27 (December 2026): a faster start</h3>
<ul>
  <li>The app opens much faster, above all the first time and on a slow connection. It used to download every page before it showed anything; now it downloads the page you open.</li>
  <li>The rest is still saved in the background during your first visit, so everything keeps working offline.</li>
</ul>
<h3>Version 3.26 (December 2026): mixed tests and progress transfer</h3>
<ul>
  <li>Every section except the Labs has a <b>Mixed test</b>: ten random questions from all its quizzes, different each time, and at the end the pages to read again. Try the one for <a href="#/gof/test">Gang of Four</a> or <a href="#/solid/test">SOLID</a>.</li>
  <li><b>Export and import your progress</b> to continue on another device. Importing keeps the best scores of both. See <a href="#/help/transfer">Move your progress to another device</a>.</li>
</ul>
<h3>Version 3.25 (December 2026): three new microservices patterns</h3>
<ul>
  <li><a href="#/microservices/cache-aside"><b>Cache-Aside</b></a>: read from the cache first, keep prices correct after a change, and survive a cache stampede.</li>
  <li><a href="#/microservices/sidecar"><b>Sidecar</b></a>: encryption, retries and metrics in a helper process beside each service, compared with a library inside it.</li>
  <li><a href="#/microservices/strangler-fig"><b>Strangler Fig</b></a>: move a shop out of its monolith one route at a time, and switch back when something goes wrong.</li>
  <li>Each has all four tabs, figures you can click and new <a href="#/glossary">glossary</a> terms. The section now has 13 patterns.</li>
</ul>
<h3>Version 3.24 (December 2026): the big picture for microservices</h3>
<ul>
  <li>The first ten microservices patterns now have <b>The big picture</b> on their Learn tab: 19 new figures you can click, such as the way back through a failed <a href="#/microservices/saga-orchestration">saga</a>, the switch inside a <a href="#/microservices/circuit-breaker">circuit breaker</a> and the ship behind the <a href="#/microservices/bulkhead">bulkhead</a>.</li>
</ul>
<h3>Version 3.23 (December 2026): the Install button is always there</h3>
<ul>
  <li><b>Install app</b> now shows in the top bar and on Home in every browser, not only in those that offer an install prompt. Where there is no prompt, as on iPhone and iPad, it shows the steps for your device. See <a href="#/help/install">Install and use offline</a>.</li>
  <li>The <a href="#/ai/ai-evaluation">Evaluation</a> lesson now explains how to score the search step of a RAG system: precision, recall and MRR.</li>
</ul>
<h3>Version 3.22 (December 2026): search and index</h3>
<ul>
  <li><b>Search</b> everything from any page: the magnifying glass in the top bar, <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd>. It finds patterns, lessons, the ideas inside them, lab sprints, glossary terms and help, and works offline.</li>
  <li>A new <a href="#/index"><b>Index</b></a> in the menu lists every page, by section or from A to Z.</li>
  <li>The whole app was reviewed as one course: Previous and Next now follow the order of the menu and lead on to the next section, browser tabs show the name of the page, and names, counts and descriptions agree everywhere.</li>
  <li><a href="#/gof/challenge"><b>Which pattern fits?</b></a> now covers all 23 Gang of Four patterns.</li>
</ul>
<h3>Version 3.21 (December 2026): Lab 5, a quantum simulator in C#</h3>
<ul>
  <li><a href="#/labs/lab-qsim"><b>Lab 5, Qubit lab</b></a> is ready: five sprints that grow an intern’s notebook port into a tested state-vector simulator. One honest qubit (complex amplitudes, gates as matrices, randomness you can control), many qubits without a giant matrix, circuits as data with Command, Builder and Visitor, the algorithm patterns as modules (Grover, Deutsch–Jozsa), and readout noise as a decorator, readout error mitigation and a variational loop that finds its minimum through the noise.</li>
  <li>Every sprint has real .NET 8 solutions in <code>labs/05-qubit</code>: a starter with a green regression suite and a red spec, and a reference solution. About 75 tests, all exact, all offline, in under a second.</li>
  <li>The quantum roadmap is complete: five levels and a lab.</li>
</ul>
<h3>Version 3.20 (December 2026): Quantum Level 4, engineering and operations</h3>
<ul>
  <li><a href="#/quantum"><b>Quantum Patterns, Level 4</b></a> is ready: 7 lessons in four rings on turning quantum algorithms into software that runs. Resource estimation, readout and gate error mitigation, quantum hardware selection, circuit cutting, the five execution patterns with orchestrated execution, and quantum and hybrid modules, ending with a checkpoint from a pattern to a running service.</li>
  <li>New interactive tools: a resource estimator that turns logical qubits into a surface-code patch and physical qubits, readout mitigation on a Bell state, zero-noise extrapolation with gate folding, a hardware selector with routing costs, a wire cut you can check against the uncut circuit, a timeline of where a VQE’s time goes, and the layers of a quantum application.</li>
  <li>Pattern cards for engineering patterns show where they work in the software stack. All Q# was run on the QDK simulator and resource estimator, and all C# compiled and run on .NET. New <a href="#/glossary">glossary</a> terms for Level 4.</li>
</ul>
<h3>Version 3.19 (December 2026): Quantum Level 3, hybrid patterns</h3>
<ul>
  <li><a href="#/quantum"><b>Quantum Patterns, Level 3</b></a> is ready: 7 lessons in four rings on how today’s quantum computers are really used, as accelerators inside classical loops. Quantum-classic split, variational quantum algorithms, VQE, QAOA (and the alternating operator ansatz), warm start and the quantum kernel estimator, with a checkpoint that draws their family tree.</li>
  <li>New interactive tools: a CPU-or-QPU sorting game, a variational loop you can step with real shot noise, VQE that recovers the ground-state energy of hydrogen (−1.137 hartree) from measured Pauli terms, a QAOA landscape for MaxCut you can climb, a warm-start comparison and a quantum kernel classifier with its kernel matrix.</li>
  <li>All Q# was run on the QDK simulator and all C# compiled and run on .NET. New <a href="#/glossary">glossary</a> terms: hybrid algorithm, ansatz, parameter-shift rule, barren plateau, Hamiltonian, Pauli string, VQE, QAOA, MaxCut, warm start, quantum kernel.</li>
</ul>
<h3>Version 3.18 (December 2026): Quantum Level 2, data encoding</h3>
<ul>
  <li><a href="#/quantum"><b>Quantum Patterns, Level 2</b></a> is ready: 6 lessons in four rings on how data gets into qubits. Basis encoding, QuAM encoding (a data set in superposition), angle and dense angle encoding, amplitude encoding, and QRAM encoding with the data-loading problem, ending with a checkpoint where you choose the encoding for three real problems.</li>
  <li>Every lesson opens with a pattern card from the Quantum Computing Patterns Atlas (Weigold et al.), with a circuit diagram of the encoding.</li>
  <li>New interactive tools: a bit-by-bit encoder with a qubit calculator, a data-set builder in superposition, feature sliders for angle encoding, an amplitude encoder for your own numbers, a qubit-count comparison up to 2⁴⁰ values, a QRAM tree you can route through, and a “does the speedup survive?” calculator.</li>
  <li>All Q# was run on the QDK simulator and all C# compiled and run on .NET. New <a href="#/glossary">glossary</a> terms for the encodings, QRAM, feature scaling and the data-loading problem.</li>
</ul>
<h3>Version 3.17 (December 2026): Quantum Level 1, algorithm patterns</h3>
<ul>
  <li><a href="#/quantum"><b>Quantum Patterns, Level 1</b></a> is ready: 11 lessons in four rings, from preparing states to reading the answer. Ten patterns (Initialization, Uniform superposition, Creating entanglement, Oracle, Function table, Uncompute, Phase shift, Amplitude amplification, Quantum Fourier transform, Speedup via verifying), assembled into Deutsch, Deutsch–Jozsa, Grover and Shor, with a checkpoint.</li>
  <li>Every Level 1 lesson opens with a <b>pattern card</b>: the intent, a circuit diagram with the pattern highlighted, a strip that shows where it works in a quantum program, then problem, solution, consequences, known uses and related patterns.</li>
  <li>New interactive tools: a state-preparation bench, an oracle with a “play the classical computer” game, a function-table builder, an uncompute switch, Deutsch’s algorithm with phase kickback, a Grover bench with bars and a rotating arrow, QFT dials, a period finder and Shor’s algorithm for 15 with its classical check.</li>
  <li>More diagrams: every Q# snippet in Level 0 and Level 1 now comes with its circuit drawn above the code. All Q# was run on the QDK simulator and all C# compiled and run on .NET.</li>
  <li>New <a href="#/glossary">glossary</a> terms: oracle, phase kickback, Toffoli gate, uncomputation, Grover’s algorithm, diffusion operator, QFT, period finding, Shor’s algorithm, Deutsch–Jozsa and more.</li>
</ul>
<h3>Version 3.16 (December 2026): Quantum Patterns</h3>
<ul>
  <li><a href="#/quantum"><b>Quantum Patterns</b></a>, a new section for engineers and students with no physics background. <b>Level 0, How a qubit thinks</b>, is ready: 11 lessons in four circles, from one qubit to entanglement, circuits, interference, noise and what quantum computers are really good for, ending with a checkpoint.</li>
  <li>New interactive tools: a qubit arrow you can drag, a measurement bench with shots, mirror gates, a 3D Bloch sphere you can turn, a Bell-pair bench, a circuit builder you can step through, a two-path interferometer and a noise simulator. All run in the browser, offline.</li>
  <li>Code in <b>Q#</b> (Microsoft Quantum Development Kit; every snippet was run on its simulator) and small <b>C#</b> simulations with <code>System.Numerics.Complex</code>.</li>
  <li>The overview explains where quantum software patterns come from (Leymann’s pattern language and the Quantum Computing Patterns Atlas) and lists the coming levels: algorithm patterns, data encoding, hybrid patterns, engineering, and Lab 5.</li>
  <li>About 35 new <a href="#/glossary">glossary</a> terms in the new Quantum category, a third learning path on Home and a Quantum button in the bottom bar.</li>
</ul>
<h3>Version 3.15 (December 2026)</h3>
<ul>
  <li>A new <b>Home</b> page with two learning paths (design patterns and AI) that remember where you stopped, and a refreshed app icon and link preview.</li>
  <li>This help now covers all of AI Patterns and Lab 4.</li>
</ul>
<h3>Versions 3.8 to 3.14: AI Patterns</h3>
<ul>
  <li><a href="#/ai"><b>AI Patterns</b></a>, a new section in five levels: <b>0</b> How an LLM works, <b>1</b> The LLM as a component, <b>2</b> Knowledge and context with RAG, <b>3</b> Agents, <b>4</b> In production (LLMOps). Each level ends with a checkpoint.</li>
  <li>Interactive 3D spaces for vectors and embeddings, and simulations of chat calls, prompts, tool calls, RAG pipelines, agent loops, evaluation, tracing, cost and prompt-injection attacks. They are all simulated in the browser: no account or API key is needed.</li>
  <li><a href="#/labs/lab-assistant"><b>Lab 4, Lumen</b></a>: build a support assistant for a lamp shop in five sprints, from a testable prompt to an evaluated agent. The tests use a fake model, so they run offline and always give the same answer.</li>
  <li>About 130 new <a href="#/glossary">glossary</a> terms in the new AI category.</li>
</ul>
<h3>Earlier</h3>
<ul>
  <li>3.7: fairer quizzes, Fit to screen for diagrams on phones, automatic checks of every page.</li>
  <li>3.4 to 3.6: the Labs section with its first three projects.</li>
  <li>3.3: Patterns in combination. 3.2: the UML diagrams section.</li>
</ul>` },

  { id: 'uml', icon: '\u25AD', title: 'The UML diagrams section', html: `
<p>The first section teaches the language the rest of the app is drawn in. Its <a href="#/uml">overview</a> covers the history of UML (Booch, Rumbaugh, Jacobson, the OMG, UML 2.x), the family tree of the 14 diagrams and a table of which diagram answers which question.</p>
<p>Each diagram page has four tabs:</p>
<ul>
  <li><b>Learn</b>: an introduction, the notation piece by piece (click any element of the figure to see what it means), a notation table, a real-world example drawn as a clickable figure, the mapping from UML to modern C#, common mistakes, when to use it and where it appears in the rest of the app.</li>
  <li><b>Step by step</b>: the example diagram is built one element at a time. Use <b>Next</b>, <b>Back</b>, <b>Play all</b> or the \u2190 \u2192 keys; each step explains the new element and highlights the C# lines it corresponds to.</li>
  <li><b>Practice</b>: short exercises where you draw or complete a diagram yourself. See <a href="#/help/practice">The Practice tab</a>.</li>
  <li><b>Quiz</b>: as for the patterns, 80% or more marks the diagram complete.</li>
</ul>
<p>Start with the <b>class</b> and <b>sequence</b> diagrams: they are the two you will meet most in the pattern pages.</p>` },

  { id: 'ai', icon: '\u25C9', title: 'The AI Patterns section', html: `
<p>The <a href="#/ai">AI Patterns</a> section teaches how to build software with large language models (LLMs), starting from zero. It is organized in five levels, and the order matters: each level builds on the one before.</p>
<div class="table-scroll"><table class="help-table">
  <thead><tr><th>Level</th><th>What you learn</th><th>Inside a level</th></tr></thead>
  <tbody>
    <tr><td><b>0</b> How an LLM works</td><td>Numbers and vectors, similarity, tokens, embeddings, attention, sampling, training, context windows, hallucinations. No AI or math background needed.</td><td>Four concentric <b>circles</b>: start with Circle 0, the core, then move outward.</td></tr>
    <tr><td><b>1</b> The LLM as a component</td><td>Calling a model from C#, prompting, structured output, function calling.</td><td>Four <b>steps</b>.</td></tr>
    <tr><td><b>2</b> Knowledge and context (RAG)</td><td>Retrieval-augmented generation, chunking, vector and hybrid search, GraphRAG, RAG or fine-tuning, caching and routing, guardrails.</td><td>Four <b>rings</b>.</td></tr>
    <tr><td><b>3</b> Agents</td><td>Tool use, ReAct, memory, planning, workflows, multi-agent systems, human in the loop, agentic RAG.</td><td>Four rings.</td></tr>
    <tr><td><b>4</b> In production (LLMOps)</td><td>Evaluation, tracing, cost, security and prompt injection.</td><td>Four rings: measure, see, afford, defend.</td></tr>
  </tbody>
</table></div>
<p>A small \u201Cyou are here\u201D figure at the top of each lesson shows its level and its circle, step or ring. The last page of every level is a <b>checkpoint</b> that ties the level together. After Level 4, put it all into practice in <a href="#/labs/lab-assistant">Lab 4, Lumen</a>.</p>
<h3>A lesson</h3>
<p>Each lesson has three tabs, <b>Learn</b>, <a href="#/help/practice"><b>Practice</b></a> and <b>Quiz</b>; the checkpoints have no Practice. The Learn tab is a short list of ideas, and every idea has the same three steps:</p>
<ul>
  <li><b>Picture it</b>: an everyday comparison.</li>
  <li><b>See it</b>: a figure you can tap, or a small simulation with buttons and sliders. Play with it: nothing can break. Each one has a short guide above it: what you see, how to play, what to understand. 3D spaces turn when you drag their empty part; Front, Side and Top give fixed views.</li>
  <li><b>Name it</b>: the real term, which is also in the <a href="#/glossary">glossary</a>.</li>
</ul>
<p>From Level 1 on, lessons also show the <b>C#</b> that does the same thing with current .NET libraries (Microsoft.Extensions.AI, the Microsoft Agent Framework, OpenTelemetry). The simulations never call a real model: everything runs in your browser, offline, with no API key.</p>
<p>Boxes called <b>Under the hood</b> hold the little math there is (cosine similarity, the attention formula, softmax, gradient descent). They are closed by default and optional. Where a box is not enough, it links to the optional last part of the section, also called <b>Under the hood</b>: six pages with the math behind the lessons, each idea with a picture, a formula and small numbers. They have a short quiz, but they don\u2019t count in your progress. Every lesson ends with <b>What to keep</b>; the quiz marks the lesson complete at 80%.</p>` },

  { id: 'quantum', icon: '\u269B', title: 'The Quantum Patterns section', html: `
<p>The <a href="#/quantum">Quantum Patterns</a> section teaches quantum computing to software engineers and students, starting from zero, and then the recognized patterns of quantum software. It has five levels; the order matters.</p>
<div class="table-scroll"><table class="help-table">
  <thead><tr><th>Level</th><th>What you learn</th><th>Inside a level</th></tr></thead>
  <tbody>
    <tr><td><b>0</b> How a qubit thinks</td><td>Qubits, measurement, gates, the Bloch sphere, many qubits, entanglement, circuits, interference, noise, what quantum computers are good for. No physics or math background needed.</td><td>Four concentric <b>circles</b>: start with Circle 0, one qubit.</td></tr>
    <tr><td><b>1</b> Algorithm patterns</td><td>Initialization, uniform superposition, creating entanglement, oracle, function table, uncompute, phase shift, amplitude amplification (Grover), the quantum Fourier transform and speedup via verifying (Shor).</td><td>Four <b>rings</b>: preparing states, asking the question, steering amplitudes, reading the answer.</td></tr>
    <tr><td><b>2</b> Data encoding</td><td>Basis, QuAM, angle (and dense angle), amplitude and QRAM encoding; the data-loading problem and how to check a speedup claim.</td><td>Four <b>rings</b>: bit strings, angles, amplitudes, getting data in.</td></tr>
    <tr><td><b>3</b> Hybrid patterns</td><td>Quantum-classic split, variational algorithms (VQA), VQE for hydrogen, QAOA for MaxCut, warm start, quantum kernel estimator.</td><td>Four <b>rings</b>: splitting the work, circuits that learn, optimizing, learning from data.</td></tr>
    <tr><td><b>4</b> Engineering</td><td>Resource estimation, readout and gate error mitigation, hardware selection, circuit cutting, execution patterns and orchestration, quantum and hybrid modules.</td><td>Four <b>rings</b>: counting the cost, living with noise, fitting the machine, shipping it.</td></tr>
  </tbody>
</table></div>
<p>Lessons work exactly like those of AI Patterns: <b>Picture it</b>, <b>See it</b>, <b>Name it</b>, optional <b>Under the hood</b> boxes, <b>What to keep</b> and a quiz. After Level 4 comes an optional last part, also called <b>Under the hood</b>: nine pages with the math behind the lessons, which don’t count in your progress. The “you are here” figure shows the level and its circle or ring, and the last page of every level is a <b>checkpoint</b>. From Level 1 on, lessons open with a <b>pattern card</b>. After Level 4, build the simulator yourself in <a href="#/labs/lab-qsim">Lab 5, Qubit lab</a>.</p>
<h3>The interactive tools</h3>
<ul>
  <li><b>Qubit circle</b>: drag the arrow; its two shadows, squared, are the chances of 0 and 1.</li>
  <li><b>Bloch sphere</b>: a 3D ball you turn by dragging its empty part; gate buttons rotate the state with an animation.</li>
  <li><b>Circuit builder</b>: tap a box to cycle through H, X, Z, S and ● (a control; the qubit below gets ⊕). The slider shows the state after any step; red bars are negative amplitudes, cyan bars complex ones.</li>
  <li>Everything is simulated in your browser. No quantum computer, account or network is used.</li>
</ul>
<h3>Code</h3>
<p>Quantum code is in <b>Q#</b>. To run it yourself, install the <em>Microsoft Quantum Development Kit</em> extension in VS Code and press Run above <code>operation Main()</code>, or use the <code>qdk</code> Python package. The <b>C#</b> snippets show what a simulator does with the numbers and run on .NET 8 with no extra packages.</p>` },

  { id: 'organize', icon: '\u2630', title: 'How the app is organized', html: `
<ul>
  <li><b>Bottom bar</b> (phones and small tablets): one tap to Home, to any of the seven sections or to the Labs.</li>
  <li><b>Sidebar</b> (the \u2630 button on phones): the seven sections (UML Diagrams, SOLID, Gang of Four, Architectural, Microservices, AI Patterns, Quantum Patterns), each with its <em>Overview</em>, its groups and its patterns. Sections and groups start closed; press a name to open or close it. The group of the page you are on is colored. The counter next to a section shows how many of its pages you have completed, plus one for the mixed test; optional pages are not counted. A \u2713 marks a completed page. Below the sections are the <a href="#/index">Index</a>, the Glossary, Help and About.</li>
  <li><b>Section overview</b>: theory and history for the whole section (where the ideas came from, how they relate) and further reading. In Architectural, Microservices, AI and Quantum it opens with what the section covers and what it leaves out. The SOLID overview also has a matrix of which GoF patterns apply which principle.</li>
  <li><b>Challenges</b>: \u201CWhich pattern fits?\u201D (Gang of Four, Architectural, Microservices) and the SOLID challenge give you real-world scenarios and ask you to pick the right pattern or spot the violated principle. In Architectural and Microservices it has three rounds, from easy to hard, with hints. All rounds are open, and they don\u2019t change the progress of the section.</li>
  <li><b>Mixed test</b>: every section except the Labs has one, under its Overview in the sidebar. It draws ten random questions from all the quizzes of the section.</li>
  <li><b>Labs</b>: five projects in sprints (junior, intermediate, advanced, Lumen, an AI support assistant, and Qubit lab, a quantum simulator) with real .NET solutions and tests in the repository.</li>
  <li><b>Patterns in combination</b> (Gang of Four, advanced): ten pages where several patterns work together. Classes are colored by pattern and tagged with every role they play, and a role map shows where the patterns meet. Read them after the individual patterns.</li>
  <li><b>Pattern pages</b> (Gang of Four, Architectural, Microservices): a header with the category, the intent and the tabs Learn, Without the pattern, Interactive lab and Quiz. In Microservices the Learn tab also has <b>In a monolith</b>. <b>SOLID</b> pages have Learn, Violation vs fix and Quiz; <b>UML</b> diagrams and <b>Patterns in combination</b> have Learn, Step by step and Quiz; <b>AI and quantum</b> lessons, and the introductory lessons (<b>Dependency injection</b> in SOLID, <b>Aggregates</b> in Architectural, <b>From monolith to services</b> and <b>Messaging basics</b> in Microservices), have Learn and Quiz. All the pages of SOLID, Architectural and Microservices, the 23 Gang of Four patterns, the UML diagrams and all the AI and quantum lessons except the checkpoints and the optional <b>Under the hood</b> pages also have <a href="#/help/practice">Practice</a>, just before the quiz.</li>
  <li><b>Previous and next</b>: buttons at the bottom of every page follow the order of the menu, and the last page of a section leads to the next one.</li>
  <li><b>Home</b>: what\u2019s new, your progress per section, three learning paths (design patterns, AI and quantum) whose steps open the next page you haven\u2019t completed, and a \u201CContinue\u201D button that takes you back to the last page you opened.</li>
  <li><b>Top bar</b>: the magnifying glass opens the <a href="#/help/search">search</a>, <b>?</b> opens the help for the page you are on, the book opens the <a href="#/glossary">glossary</a>, and the moon/sun switches dark mode.</li>
</ul>` },

  { id: 'labs', icon: '\u2697', title: 'The Labs section', html: `
<p>Labs are projects in sprints. Each sprint gives you a ticket, code that needs to change, and real .NET solutions in the repository under <code>labs/</code>: a <code>starter/</code> to work in and a <code>solution/</code> to compare with.</p>
<ul>
  <li><b>Brief</b>: the ticket, its acceptance criteria and the commands to get the code.</li>
  <li><b>Diagnose</b>: click a smell to highlight where it lives in the code you inherit; answer the questions before opening the answers.</li>
  <li><b>Design</b>: the target design as a clickable diagram, the decisions behind it, and hints you open one at a time.</li>
  <li><b>Refactor</b>: small safe steps, common mistakes and the reference solution (files marked new or changed).</li>
  <li><b>Tests</b>: the spec test by test; click a test name to jump to it.</li>
  <li><b>Reflect</b>: questions, a senior\u2019s review and a self-check. Ticking every box lets you mark the sprint complete.</li>
</ul>
<p>Run <code>dotnet test X.Tests</code> (must stay green) and <code>dotnet test X.Spec</code> (red until you finish) in the starter folder. The <a href="#/labs">Labs overview</a> explains the rules.</p>
<h3>Lab 4: Lumen, an assistant with AI</h3>
<p><a href="#/labs/lab-assistant">Lumen</a> is a support assistant for a lamp shop, built in five sprints: a prompt you can test, structured output, RAG over the shop\u2019s documents, an agent with tools, and production (evaluation, tracing, cost, security). It uses Microsoft.Extensions.AI. The tests talk to a <b>fake model</b> (<code>FakeChatClient</code>), so they run offline, need no API key and always give the same result. Do the AI levels first: each sprint links to the lessons it builds on.</p>
<h3>Lab 5: Qubit lab, a quantum simulator</h3>
<p><a href="#/labs/lab-qsim">Qubit lab</a> grows a notebook port into a tested state-vector simulator in five sprints: one qubit with complex amplitudes, many qubits and entanglement, circuits as data (Command, Builder, Visitor), the algorithm patterns as modules (Grover, Deutsch–Jozsa), and readout noise, mitigation and a hybrid loop. Randomness comes in through an interface, so every test is exact. Do the quantum levels first: each sprint links to the lessons it builds on.</p>` },

  { id: 'search', icon: '\u2315', title: 'Search and index', html: `
<p>There are two ways to find a topic. Use the <b>search</b> when you know what you are looking for, and the <b>index</b> when you want to see what there is.</p>
<h3>Search</h3>
<ul>
  <li>Open it with the magnifying glass in the top bar, <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>\u2318</kbd> <kbd>K</kbd> on a Mac) or <kbd>/</kbd>.</li>
  <li>It covers every page (principles, patterns, diagrams, lessons, lab sprints), the ideas inside the lessons, the glossary, the section overviews and this help. The buttons under the box narrow the results.</li>
  <li>Move with <kbd>\u2191</kbd> <kbd>\u2193</kbd>, open with <kbd>Enter</kbd>, close with <kbd>Esc</kbd>.</li>
  <li>Abbreviations and everyday words work too: try <em>SRP</em>, <em>pub/sub</em>, <em>undo</em> or <em>wrapper</em>. Small typing mistakes are forgiven.</li>
  <li>It runs entirely in your browser, so it works offline.</li>
</ul>
<h3>Index</h3>
<p>The <a href="#/index">Index</a>, in the menu, lists every page: <b>By section</b>, or <b>A to Z</b> in one alphabetical list, where you can also include the glossary terms. A \u2713 marks the pages you have completed.</p>` },

  { id: 'learn', icon: '\u{1F4D6}', title: 'The Learn tab', html: `
<p>The Learn tab goes from general to concrete:</p>
<ol>
  <li><b>Introduction</b>: the problem the pattern solves in general, its history and how it works, with the key idea in one sentence and the principles it builds on. No specific example yet.</li>
  <li><b>In a monolith</b> (Microservices only): whether a single program needs the pattern too, and why, with a few lines of C#. The first lesson, <a href="#/microservices/monolith-to-services">From monolith to services</a>, explains the idea.</li>
  <li><b>The pattern in principle</b>: the canonical UML class diagram (the generic roles, as in the original catalog) and a table that maps each role to the class that plays it in the example.</li>
  <li><b>Real-world example</b>: a concrete problem, the solution, an everyday analogy and the participants.</li>
  <li><b>Use it when / Don\u2019t use it when</b>, <b>In .NET and C#</b> (where the framework already uses or provides the pattern), <b>Pros and cons</b>, how it relates to SOLID, <b>Key terms</b> from the glossary and <b>Related patterns</b>.</li>
</ol>` },

  { id: 'without', icon: '\u21C4', title: 'Without the pattern', html: `
<p>Patterns only make sense when you see the problem they solve. This tab puts a naive version and the pattern version side by side, each with its own code and diagram.</p>
<ul>
  <li><b>Change requests</b>: realistic scenarios (\u201Cadd a new payment method\u201D, \u201Cthe broker is down\u201D). Pick one and both sides react: the affected lines and classes light up, a verdict tells you what happened, and metrics such as \u201Cfiles touched\u201D or \u201Clost events\u201D make the difference concrete.</li>
  <li>Each comparison includes at least one honest case where the <b>simpler code wins</b>. Patterns have a cost; knowing when <em>not</em> to use one is part of learning it (see <a href="#/glossary/yagni">YAGNI</a>).</li>
  <li><b>Code smells</b>: the warning signs in the naive version that should make you think of this pattern.</li>
  <li><b>SOLID check</b>: which principles the naive code violates and the pattern restores, supports or is in tension with.</li>
</ul>` },

  { id: 'lab', icon: '\u25B6', title: 'The interactive lab', html: `
<p>The lab runs the real-world example step by step, so you can watch objects call each other while the C# code follows along.</p>
<h3>Controls</h3>
<ul>
  <li><b>Scenario controls</b> at the top: options (for example which service fails, which strategy is used) and action buttons (\u201CPlace order\u201D, \u201CSend 3 calls\u201D). Changing an option updates the code and the diagrams.</li>
  <li><b>\u23EE \u25C0 Play \u25B6\u25B6</b>: go to the start, step back, play or pause, step forward. You can also step with the <kbd>\u2190</kbd> and <kbd>\u2192</kbd> keys once the lab has focus.</li>
  <li><b>Speed</b>: 0.5\u00D7 to 2\u00D7. The app remembers your choice.</li>
  <li>The <b>explanation</b> under the controls tells you what happens at the current step and why.</li>
</ul>
<h3>Panels</h3>
<ul>
  <li><b>Class diagram (UML)</b>: the classes involved in the current step are highlighted; the others fade.</li>
  <li><b>Objects at runtime</b>: the actual objects. Tokens travel along the links for each call; state changes (counters, statuses, queues) update live. See <a href="#/help/diagrams">Reading the diagrams</a>.</li>
  <li><b>C# (.NET 8+)</b>: the lines that run in the current step are highlighted and scrolled into view. <b>Copy</b> copies the code.</li>
  <li><b>Console</b>: a log of outcomes, colored green for success, amber for warnings and red for errors. Compare runs by changing a scenario and running again.</li>
</ul>
<p>On a phone the panels are stacked; scroll down to see the runtime view and the code. Wide diagrams scroll sideways and follow the step that is playing; tap <b>Fit to screen</b> above a diagram to see all of it at once, and <b>Actual size</b> to read small labels again. Your choice applies to every diagram.</p>` },

  { id: 'diagrams', icon: '\u25A6', title: 'Reading the diagrams', html: `
<h3>Class diagrams</h3>
<p>Boxes are classes: the name at the top (italic for abstract), then fields, then methods (<code>+</code> public, <code>-</code> private). A word in \u00ABguillemets\u00BB above the name is a <a href="#/glossary/stereotype">stereotype</a> such as \u00ABinterface\u00BB. Notes have a folded corner; dashed frames group related elements.</p>
<div data-legend></div>
<p>More in the glossary: <a href="#/glossary/uml-inheritance">inheritance</a>, <a href="#/glossary/realization">realization</a>, <a href="#/glossary/association">association</a>, <a href="#/glossary/uml-dependency">dependency</a>, <a href="#/glossary/uml-aggregation">aggregation</a>, <a href="#/glossary/uml-composition">composition</a>.</p>
<h3>Objects at runtime</h3>
<ul>
  <li>An object is written <code>: TypeName</code> (underlined, as in UML object diagrams), with its current state below.</li>
  <li><b>Highlighted</b> objects take part in the current step. <b>Red</b> objects are failing or in an error state. <b>Dashed, faded</b> objects are not used in the current scenario. Rounded boxes are states of a state machine.</li>
  <li><b>Tokens</b> moving along links are <a href="#/glossary/message">messages</a>: a call goes towards the receiver, a return comes back, a create makes an object appear, and an error is red. The label says what is sent.</li>
</ul>` },

  { id: 'practice', icon: '\u270E', title: 'The Practice tab', html: `
<p>Short exercises between reading a page and its quiz, so that you have drawn and written something yourself before you reach the Labs. Each page has one to three steps, from easy to harder.</p>
<ul>
  <li><b>Draw it</b>: choose an arrow, tap the box where it starts, then the box where it points. In a sequence diagram you choose a message, who sends it and who receives it. In a timing diagram you tap the state for each stretch of time. If a move is wrong, you read why and try again. With a keyboard, use <kbd>Tab</kbd> and <kbd>Enter</kbd>.</li>
  <li><b>Sort them</b> and <b>Put them in order</b>: tap the group a sentence belongs to, or the step that comes next. A wrong tap tells you why.</li>
  <li><b>Build the circuit</b> (Quantum): tap a gate, then the qubit it works on, until your circuit gives the goal. You can undo every gate.</li>
  <li><b>Fill the gaps</b>: type the missing words of a small C# example. In AI, Quantum and some UML diagrams you tap them from a list instead. <b>Check</b> gives a hint for every gap that is still open.</li>
  <li><b>Write it yourself</b>: write one small class. <b>Check</b> marks the parts it finds and tells you the next one to work on.</li>
</ul>
<p>The app has no C# compiler and works offline, so the last kind of step only <b>looks for the parts</b> of the answer in your text. It can miss a correct answer that is written in another way. Open <b>Show a solution</b>, compare, and mark the step as done yourself. To compile your code, paste it into a .NET project.</p>
<p>There is no score. The steps you finish get a \u2713, but they don\u2019t change the progress of the section. What you type is kept only until you close or reload the app.</p>` },

  { id: 'quiz', icon: '\u2713', title: 'Quizzes and progress', html: `
<ul>
  <li>Every principle, pattern, diagram and lesson has a short quiz. Every answer comes with an explanation, right or wrong.</li>
  <li>Score <b>80% or more</b> to mark the page complete. Lab sprints are marked complete from their Reflect tab. Your best score is kept; you can retake a quiz at any time.</li>
  <li>The <b>mixed test</b> of a section asks ten random questions from all its quizzes, except those of optional pages. The name of the page a question comes from is shown above it, except where it would give the answer away. At the end you get a list of pages to read again. With 80% or more the test is passed and counts as one more step in the section\u2019s progress. Labs have no quizzes, so they have no mixed test.</li>
  <li>Progress (completed pages, best scores, finished practice steps, ticked lab boxes, last page opened) is stored only in this browser on this device. It doesn\u2019t sync by itself, but you can <a href="#/help/transfer">move it with a file</a>.</li>
</ul>
<div data-reset></div>` },

  { id: 'transfer', icon: '\u21C5', title: 'Move your progress to another device', html: `
<p>The app has no accounts and no server, so your progress travels in a small file that you carry yourself.</p>
<ol>
  <li>On the device that has your progress, press <b>Export progress</b>. A file named <code>design-patterns-progress-</code> and the date is saved, usually in Downloads.</li>
  <li>Send it to the other device, for example by email to yourself.</li>
  <li>On the other device, open this page, press <b>Import progress</b> and choose the file.</li>
</ol>
<div data-transfer></div>
<ul>
  <li>Importing <b>merges</b> and never deletes: for every quiz, mixed test and challenge the better score of the two devices stays, and completed pages, practice steps and ticked lab boxes are added together. Importing the same file twice does no harm.</li>
  <li>To bring two devices level, export from each one and import on the other. It isn\u2019t automatic: repeat it whenever you like.</li>
  <li>An installed app on iPhone and iPad keeps its own progress, separate from Safari. Use the file to move it there too.</li>
  <li>The file is also a <b>backup</b>, for example before you clear your browser\u2019s data. It holds only your progress, not your name or settings. It all works offline.</li>
</ul>` },

  { id: 'install', icon: '\u21E9', title: 'Install and use offline', html: `
<p>The app is a Progressive Web App: once installed, it opens in its own window and works without a connection.</p>
<ul>
  <li>Press <b>Install app</b> in the top bar (<b>Install</b> on a phone) or <b>Install for offline use</b> on Home. It opens your browser\u2019s install prompt or shows the steps for your device. The buttons disappear inside the installed app.</li>
  <li><b>Chrome or Edge on a computer or Android</b>: confirm the prompt, or use the install icon in the address bar / the browser menu.</li>
  <li><b>Safari on iPhone or iPad</b>: tap <b>Share</b>, then <b>Add to Home Screen</b>.</li>
  <li><b>Safari on Mac</b>: <b>File \u2192 Add to Dock</b>.</li>
  <li>Everything is cached on first visit, so it also works offline in the browser. An <b>Offline</b> badge appears in the top bar when you have no connection.</li>
  <li><b>Updates</b> are automatic: when a new version is published, the app reloads with it the next time it is online. You never need to clear the cache.</li>
</ul>` },

  { id: 'keyboard', icon: '\u2328', title: 'Keyboard, dark mode and accessibility', html: `
<ul>
  <li><kbd>Tab</kbd> moves through links and controls; the first <kbd>Tab</kbd> offers \u201CSkip to content\u201D.</li>
  <li><kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>\u2318</kbd> <kbd>K</kbd> on a Mac) or <kbd>/</kbd> opens the search from any page.</li>
  <li>In the lab, <kbd>\u2190</kbd> and <kbd>\u2192</kbd> step backwards and forwards.</li>
  <li><kbd>Esc</kbd> closes the search, and the navigation menu on small screens.</li>
  <li>The moon/sun button switches between light and dark mode; the first time, the app follows your system setting.</li>
  <li>If your system asks for <b>reduced motion</b>, animations are shortened and scrolling is instant.</li>
  <li>Diagrams have text descriptions for screen readers, and everything they show is also explained in the step text.</li>
</ul>` },

  { id: 'glossary', icon: '\u{1F4D5}', title: 'The glossary', html: `
<p>The <a href="#/glossary">glossary</a> explains more than 370 terms used across the app, from <a href="#/glossary/polymorphism">polymorphism</a> and <a href="#/glossary/idempotency">idempotency</a> to tokens and agents (the AI category) and qubits and interference (the quantum category). Each entry links to related terms and to the patterns where the term matters. You can search it or filter by topic.</p>
<p>Every Learn tab lists its <b>Key terms</b>, which open the glossary at the right entry.</p>` },

  { id: 'privacy', icon: '\u{1F512}', title: 'Privacy', html: `
<ul>
  <li>No accounts, no cookies, no analytics, no ads, no tracking.</li>
  <li>The app stores six things in your browser\u2019s local storage, and they leave your device only if you <a href="#/help/transfer">export your progress</a> yourself: your progress (<code>dps.progress.v1</code>), the boxes you tick in the Labs (<code>dps-lab-\u2026</code>), your theme (<code>dps.theme</code>), the lab speed (<code>dps.speed</code>), whether diagrams fit the screen (<code>dps.fit</code>) and the view of the index (<code>dps.index</code>). Until you close the tab, it also remembers that the opening animation has played (<code>dps.intro</code>). Searches run in your browser and are not stored.</li>
  <li>You can erase your progress with the button under <a href="#/help/quiz">Quizzes and progress</a>, or remove everything by clearing this site\u2019s data in your browser settings.</li>
  <li>The site is hosted on GitHub Pages, which, like any web server, sees the technical details of each request (such as the IP address) to deliver the pages.</li>
</ul>` }
];

/* About page (#/about): the app, its creator and its sources. The creator card and the
   books list are filled in by app.js from DPS.appInfo and DPS.authorBooks. */
DPS.authorBooks = [
  { title: 'From Grid to Core', sub: 'How a Nuclear Power Plant Works, for the Engineer Who Has Never Seen One', slug: 'nexus-1' },
  { title: 'From Flood to Cause', slug: 'fromfloodtocause' },
  { title: 'From Trial to Policy', slug: 'Q-Learning' },
  { title: 'From Entity to Context', slug: 'fromentitytocontext' },
  { title: 'From Schema to System', slug: 'schematosystem' },
  { title: 'From Queue to Core', sub: 'Birth-Death Processes and the Stochastic Foundations of Reactor Kinetics', slug: 'fromqueuetocore' },
  { title: 'From Context to Flow', slug: 'fromcontexttoflow' },
  { title: 'From Domain to Twin', slug: 'fromdomaintotwin' },
  { title: 'From Table to Twin', slug: 'fromtabletotwin' },
  { title: 'From Flow to Services', slug: 'fromflowtoservices' },
  { title: 'From Flow to Proof', slug: 'fromflowtoproof' },
  { title: 'From Core to Contract', slug: 'fromcoretocontract' },
  { title: 'From Blueprint to Core', slug: 'fromblueprinttocore' },
  { title: 'From Certainty to Calibration', slug: 'fromcertaintytocalibration' },
  { title: 'From Services to Runtime', slug: 'fromservicestoruntime' },
  { title: 'From Runtime to Distribution, Volume I', slug: 'fromruntimetodistribution-volumei' },
  { title: 'From Runtime to Distribution, Volume II', slug: 'fromruntimetodistribution-volumeii' },
  { title: 'From Runtime to Distribution, Volume III', slug: 'fromruntimetodistribution-volumeiii' },
  { title: 'From Contract to Container', slug: 'fromcontracttocontainer1' },
  { title: 'From File to Framework', slug: 'fromfiletoframework' },
  { title: 'From Core to Quantum', slug: 'fromcoretoquantum' },
  { title: 'From Stochastic Chaos to Deterministic Certainty', slug: 'fromstochasticchaostodeterministiccertainty' }
];

DPS.about = `
<p><b>Design Patterns School</b> is a free, open-source learning app. Its goal is to teach patterns in depth: not only what the code looks like, but the problem behind it, the principles it applies, when it is the wrong choice, and how it behaves when you run it.</p>
<h2>Who it is for</h2>
<p>For developers who know C# (or another object-oriented language) and want to understand design properly: why a pattern exists, which principle it applies and when it is the wrong choice. And for developers who want to add AI to their applications without a background in machine learning, or who want to understand quantum computing and its patterns without a background in physics. You need only a browser; nothing to install.</p>
<h2>What\u2019s inside</h2>
<ul class="about-stats" data-stats></ul>
<h2>How it teaches</h2>
<ul>
  <li><b>Principles first.</b> The SOLID section comes before the patterns, and every pattern page shows which principles it applies.</li>
  <li><b>Problem before solution.</b> Each classic, architectural and microservices pattern has a \u201CWithout the pattern\u201D tab: the naive code, the change requests that break it, and an honest case where the simpler code wins.</li>
  <li><b>Why before how.</b> Microservices starts with <a href="#/microservices/monolith-to-services">From monolith to services</a>, and every pattern there says whether a single program needs it too.</li>
  <li><b>Many diagrams.</b> The canonical UML, a real-world UML, big-picture figures for the architectures and microservices, and an animated lab where the diagram, the objects and the C# code move together step by step.</li>
  <li><b>Modern C#.</b> Every example targets .NET 8 or later and uses the libraries you meet at work (ASP.NET Core, EF Core, Polly, MediatR, YARP).</li>
  <li><b>Check yourself.</b> A quiz on every principle, pattern, diagram and lesson plus challenges with real situations: \u201CWhich pattern fits?\u201D for three sections and \u201CSpot the violation\u201D for SOLID, and a mixed test for every section with quizzes.</li>
  <li><b>AI from zero.</b> The AI Patterns section explains every idea three times: an everyday picture, something you can see or play with, and only then the real term. The lessons keep the math in optional boxes.</li>
  <li><b>Quantum from one qubit.</b> Quantum Patterns starts from an arrow you can drag and builds, circle by circle, to circuits and interference, with Q# code that runs on Microsoft\u2019s simulator.</li>
  <li><b>The math, if you want it.</b> AI and Quantum end with an optional part, <a href="#/help/ai">Under the hood</a>: the math behind the lessons, with pictures and small numbers. Nothing else depends on it.</li>
  <li><b>Small steps first.</b> Practice exercises, from UML to Quantum, let you try each idea yourself, a little on almost every page, with no score.</li>
  <li><b>Learn by doing.</b> Five Labs give you real .NET code to fix, with failing tests that turn green when you are done.</li>
</ul>
<h2>Sources and further reading</h2>
<ul>
  <li>E. Gamma, R. Helm, R. Johnson, J. Vlissides, <em>Design Patterns: Elements of Reusable Object-Oriented Software</em> (1994).</li>
  <li>R. C. Martin, <em>Agile Software Development: Principles, Patterns, and Practices</em> (2002) and <em>Clean Architecture</em> (2017).</li>
  <li>M. Fowler, <em>Patterns of Enterprise Application Architecture</em> (2002); E. Evans, <em>Domain-Driven Design</em> (2003).</li>
  <li>M. T. Nygard, <em>Release It!</em> (2007, 2nd ed. 2018); C. Richardson, <em>Microservices Patterns</em> (2018).</li>
  <li>A. Vaswani et al., <em>Attention Is All You Need</em> (2017); P. Lewis et al., <em>Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks</em> (2020); S. Yao et al., <em>ReAct: Synergizing Reasoning and Acting in Language Models</em> (2022).</li>
  <li>Anthropic, <em>Building effective agents</em> (2024); OWASP, <em>Top 10 for LLM Applications</em>.</li>
  <li>F. Leymann, <em>Towards a Pattern Language for Quantum Algorithms</em> (2019); M. Weigold et al., <em>Patterns for Hybrid Quantum Algorithms</em> (2021); the Quantum Computing Patterns Atlas (PlanQK); M. Nielsen and I. Chuang, <em>Quantum Computation and Quantum Information</em> (2010).</li>
  <li>Microsoft Learn: .NET architecture guides and the documentation of ASP.NET Core, EF Core, Polly, YARP, Microsoft.Extensions.AI, the Microsoft Agent Framework and the Quantum Development Kit (Q#).</li>
</ul>
<h2>Technical details</h2>
<ul>
  <li>A static web app in plain JavaScript, HTML and CSS, with no frameworks, no build step and no external services. Diagrams are drawn as SVG in the browser.</li>
  <li>The C# examples target .NET 8 or later and use current APIs (records, primary constructors, minimal APIs, Polly v8, Microsoft.Extensions.AI).</li>
  <li>Installable and offline-capable (service worker), hosted on GitHub Pages.</li>
  <li>Released under the MIT license. <a data-repo target="_blank" rel="noopener">Source code on GitHub \u2192</a></li>
</ul>
<h2>License</h2>
<p>The code is published under the MIT license. You may use and share it; please keep the copyright line.</p>
<p class="muted small" data-version></p>`;
