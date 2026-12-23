# Design Patterns School

An installable, offline-ready web app that teaches design patterns with **interactive, animated diagrams** and **modern C# (.NET 8+)**.

- **UML Diagrams** (first section): all 14 UML 2.x diagrams (class, object, package, component, composite structure, deployment, profile, use case, activity, state machine, sequence, communication, timing, interaction overview). Each has theory, the notation piece by piece in clickable figures, a real-world example, the mapping to C#, common mistakes, a "Step by step" tab that builds the diagram element by element next to the C# code, and a quiz.
- **SOLID Principles** (foundations, before GoF): SRP, OCP, LSP, ISP, DIP, each with an in-depth Learn tab, a "Violation vs fix" comparison and a quiz, plus a lesson on dependency injection and lifetimes, a "Spot the violation" challenge and a SOLID × patterns matrix.
- **Gang of Four**: all 23 classic patterns, plus an advanced "Patterns in combination" group: ten pages (MVC, undo, factories, pipelines, interpreters, event bus and more) where several patterns cooperate, with role-colored diagrams and compiled C#.
- **Architectural**: MVC, MVP, MVVM, Layered, an Aggregates lesson, Clean, Hexagonal, Vertical Slice, CQRS, Event Sourcing, Repository.
- **Microservices**: a first lesson on why systems are split (From monolith to services), API Gateway / BFF, Timeout & Fallback, Retry, Circuit Breaker, Bulkhead, Cache-Aside, a Messaging basics lesson, Transactional Outbox, Inbox, Dead Letter Queue, Saga (orchestration and choreography), Sidecar, Strangler Fig.
- **AI Patterns**: large language models, RAG and agents taught from zero in five levels (How an LLM works, The LLM as a component, Knowledge and context with RAG, Agents, In production), 43 lessons and an optional last part, *Under the hood*, with the math behind them in 6 pages, with interactive 3D spaces and simulations that need no API key, C# with Microsoft.Extensions.AI and the Microsoft Agent Framework.
- **Quantum Patterns**: quantum computing for engineers and students with no physics background, then the recognized patterns of quantum software (Leymann's pattern language and the Quantum Computing Patterns Atlas). Level 0, *How a qubit thinks*: 11 lessons in four concentric circles (one qubit; many qubits; circuits and interference; limits and reality) with a draggable qubit, a 3D Bloch sphere, a circuit builder and an interferometer. Level 1, *Algorithm patterns*: 11 lessons in four rings (preparing states; asking the question; steering amplitudes; reading the answer) that teach ten patterns with pattern cards and circuit diagrams, and assemble Deutsch–Jozsa, Grover and Shor from them. Level 2, *Data encoding*: 6 lessons on basis, QuAM, angle, amplitude and QRAM encoding and the data-loading problem. Q# code is checked on the Microsoft QDK simulator; C# snippets compile and run. Level 3, *Hybrid patterns*: 7 lessons on the quantum-classic split, variational algorithms, VQE (hydrogen), QAOA (MaxCut), warm start and quantum kernels. Level 4, *Engineering and operations*: 7 lessons on resource estimation (checked with the Microsoft resource estimator), error mitigation, hardware selection, circuit cutting, execution patterns and orchestration, and quantum and hybrid modules. Lab 5, *Qubit lab*, builds the simulator in C#. An optional last part, *Under the hood*, holds the math behind the lessons in 9 pages: Hilbert space, collapse, gates as matrices, Bell's test, teleportation, Grover, Shor, security (post-quantum cryptography and quantum key distribution), noise and energy.
- **Labs**: five projects in sprints (junior to advanced) with real .NET solutions and failing tests under [`labs/`](labs). Brew & Byte café (junior), Quill editor (intermediate), Northwind e-shop to microservices (advanced), Lumen, a support assistant with AI (advanced), and Qubit lab, a quantum state-vector simulator built test-first (advanced).
- **What this section covers**: the overviews of Architectural, Microservices, AI and Quantum, which are parts of very large fields, open with what you will learn, what is left out and what to read next.
- **Search** (🔍 in the top bar, Ctrl+K or `/`) over every page, lesson idea, glossary term and help topic, fully offline, and an **Index** (`#/index`) of every page by section or A to Z.
- **Help** (`#/help`, with a context-sensitive **?** button in the top bar), a separate **About** page with the creator (`#/about`), and a cross-linked **Glossary** of more than 370 terms (`#/glossary`). Content lives in `js/help.js` and `js/glossary.js`.

Every microservices pattern also says whether a monolith needs it (**In a monolith**, `js/in-monolith.js`).

Each GoF, architectural and microservices pattern has four tabs:

| Tab | What you get |
| --- | --- |
| **Learn** | Problem, solution, analogy, participants, when to use / when *not* to use, real .NET examples, pros & cons |
| **Without the pattern** | The naive code next to the pattern: pick a change request and see which classes and lines must be edited (red) versus what is simply added (green), with diagrams, code smells and a SOLID check |
| **Interactive lab** | Controls that change the scenario, a step player (play / pause / step back / speed), an animated UML class diagram, a runtime object diagram, C# code whose running lines light up at each step, and a console |
| **Quiz** | 5 to 7 questions with explanations; 80%+ marks the pattern complete |

All the SOLID, architectural and microservices pages, the 23 GoF patterns and the 14 UML diagrams also have a **Practice** tab, just before the quiz: draw the arrows of a diagram, fill the gaps in a small piece of C#, then write a small class. The AI and quantum lessons, except the checkpoints and the optional *Under the hood* pages, have an easier one that is solved almost only with taps: sort things in groups, put steps in order, choose words for the gaps and build small quantum circuits. There is no score. The app has no compiler, so it looks for the parts of the answer in the text and can always show a solution.

There is also a **"Which pattern fits?"** challenge with real-world scenarios for all 23 GoF patterns. Architectural and Microservices have their own, in three rounds from easy to hard, with hints and an explanation for every wrong choice. AI and quantum lessons have a Learn, a Practice and a Quiz tab. Every section with quizzes has a **Mixed test** (`#/<section>/test`): ten random questions from all its pages, with a list of pages to read again. Progress and theme are stored in `localStorage`; progress can be exported to a file and merged on another device (`#/help/transfer`).

## Run locally

No dependencies, and nothing to build before you serve it. After adding or renaming a page, run `node tools/build-pages.mjs` (Node only) to refresh the generated list of pages in `js/pages.js`; CI fails if you forget. Serve the folder over HTTP (a service worker needs http/https):

```bash
python3 -m http.server 8080
# or: npx serve .
```

Open http://localhost:8080. To install, press **Install app** in the top bar: it opens the browser's prompt (Chrome/Edge) or shows the steps for the device (for example **Share → Add to Home Screen** on iOS).

## Checks (CI)

`.github/workflows/ci.yml` runs on every pull request:

```bash
node tools/check-static.mjs        # every app file is precached by sw.js and loaded by something; js/pages.js is up to date; the lab code in the app matches labs/
node tools/check-exercises.mjs     # every practice step is complete and its own solution passes; --emit <dir> writes its C# as a project to build
python3 -m http.server 8080 &      # then, with Playwright installed:
node tools/check-site.mjs          # every page and tab at 390px: no JS errors, no overflow, well-formed quizzes
tools/check-labs.sh labs/01-cafe   # starters: Tests green, Spec red; solutions: all green
```

## Deploy

Any static host works. For GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*.

## Project structure

```
index.html              App shell
manifest.webmanifest    PWA manifest
sw.js                   Service worker (precache + offline). Bump VERSION on every release.
css/app.css             All styles, light/dark themes, responsive layout
js/catalog.js           App version, sections and the full list of patterns (available + planned)
js/pages.js             Generated by tools/build-pages.mjs: name, tagline and file of every page
js/loader.js            Loads the files of a page when it is opened (index.html loads only the app shell)
js/engine.js            Diagram renderer, animated messages, C# highlighter, step player ("lab")
js/app.js               Routing, views, quizzes, mixed tests, progress, theme, install, fit-to-screen for diagrams on phones
js/patterns/*.js        One file per pattern
js/principles/*.js      One file per SOLID principle
js/without/*.js         "Without the pattern" comparisons (+ diagrams.js for their class diagrams)
js/practice.js          The Practice tab: drawing, sorting, timeline, circuit, gaps and writing exercises (format at the top of the file)
js/practice/*.js        Practice steps, one file per page
js/compare.js           Side-by-side change-request component
js/progress.js          Export and import of progress: file format, validation and merge rules
js/lesson-kit.js        Building blocks for the tools of the introductory lessons
js/depth-kit.js         The optional "Under the hood" pages (math behind a section): page layout, links back from the lessons, widget tools. Format at the top of the file
js/theory.js            Overview texts, timelines, SOLID matrix, SOLID challenge
js/challenges.js        "Which pattern fits?" scenarios for Architectural and Microservices, in three rounds
js/help.js              Help sections (#/help/<id>) and About page
js/figures.js           Clickable SVG figures ("The big picture" for architecture, notation and examples for UML)
js/figures-micro.js     The big-picture figures of the microservices patterns
js/in-monolith.js       "In a monolith": why one program does not need each microservices pattern, or when it does
js/umlkit.js            DPS.uk: UML shape helpers (classes, lifelines, states, nodes...) used by the figures
js/build.js             The "Step by step" diagram builder tab
js/uml/*.js             One file per UML diagram page (kind: 'diagram')
js/ai/*.js              AI Patterns lessons (kind: 'lesson') and their widget kits (ai-kit.js, ai-space.js, ai-l1kit.js ... ai-l4kit.js); ai-math-*.js and ai-mathkit.js are the optional "Under the hood" part
js/quantum/*.js         Quantum Patterns lessons (kind: 'lesson', rendered by the AI lesson page) and q-kit.js: a tiny state-vector simulator and the widgets; q-math-*.js and q-mathkit.js are the optional "Under the hood" part
js/search.js            Search dialog (Ctrl+K) and the Index page, built in the browser from the catalog, lessons and glossary
js/glossary.js          Glossary terms: [[term]] and {{pattern}} links inside definitions
js/labs.js, js/labs/     Labs renderer and sprint content; js/labs/code-*.js are generated from labs/ and loaded on first use
labs/                   The .NET solutions of the Labs (starter + solution per sprint)
tools/                  build-pages.mjs and the CI checks (static, browser crawl, labs)
icons/                  App icons
```

## Adding a pattern

1. Create `js/patterns/<id>.js` and call `DPS.registerPattern({...})` (copy an existing one). The `id` must match the entry in `js/catalog.js`.
2. Provide `learn`, `uml` (nodes and edges), `code(state)`, `runtime(state)`, `controls(api)`, `actions` (each returns a list of steps) and `quiz`.
3. In `code`, end a line with `// @tag` to let steps highlight it via `lines: ['tag']`.
4. Add the file to `ASSETS` in `sw.js` and bump `VERSION`, then run `node tools/build-pages.mjs`. Don't add it to `index.html`: pages load when they are opened.

A step looks like:

```js
{
  text: 'What happens now (HTML)',
  lines: ['quote'],                                   // code tags to highlight
  uml: { nodes: ['ctx'], edges: ['e-strategy'] },     // class diagram highlight
  rt:  { objects: ['calc'], links: ['l-strategy'] },  // runtime diagram highlight
  msg: { from: 'client', to: 'calc', label: 'Quote()' }, // animated message (add on: 'uml' for the class diagram)
  log: 'Console output',
  after: state => { /* state change applied when this step is reached */ }
}
```
