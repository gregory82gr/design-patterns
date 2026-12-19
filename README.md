# Design Patterns School

An installable, offline-ready web app that teaches design patterns with **interactive, animated diagrams** and **modern C# (.NET 8+)**.

- **UML Diagrams** (first section): all 14 UML 2.x diagrams (class, object, package, component, composite structure, deployment, profile, use case, activity, state machine, sequence, communication, timing, interaction overview). Each has theory, the notation piece by piece in clickable figures, a real-world example, the mapping to C#, common mistakes, a "Step by step" tab that builds the diagram element by element next to the C# code, and a quiz.
- **SOLID Principles** (foundations, before GoF): SRP, OCP, LSP, ISP, DIP, each with an in-depth Learn tab, a "Violation vs fix" comparison and a quiz, plus a "Spot the violation" challenge and a SOLID × patterns matrix.
- **Labs**: three projects in sprints (junior to advanced) with real .NET solutions and failing tests under [`labs/`](labs). Brew & Byte café (junior), Quill editor (intermediate) and Northwind e-shop to microservices (advanced).
- **Gang of Four**: all 23 classic patterns, plus an advanced "Patterns in combination" group: ten pages (MVC, undo, factories, pipelines, interpreters, event bus and more) where several patterns cooperate, with role-colored diagrams and compiled C#.
- **Architectural**: MVC, MVP, MVVM, Layered, Clean, Hexagonal, Vertical Slice, CQRS, Event Sourcing, Repository.
- **Microservices**: Saga (orchestration and choreography), API Gateway / BFF, Transactional Outbox, Inbox, Dead Letter Queue, Retry, Circuit Breaker, Timeout & Fallback, Bulkhead.
- **Help** (`#/help`, with a context-sensitive **?** button in the top bar), a separate **About** page with the creator (`#/about`), and a cross-linked **Glossary** of about 100 terms (`#/glossary`). Content lives in `js/help.js` and `js/glossary.js`.

Each pattern has three tabs:

| Tab | What you get |
| --- | --- |
| **Learn** | Problem, solution, analogy, participants, when to use / when *not* to use, real .NET examples, pros & cons |
| **Without the pattern** | The naive code next to the pattern: pick a change request and see which classes and lines must be edited (red) versus what is simply added (green), with diagrams, code smells and a SOLID check |
| **Interactive lab** | Controls that change the scenario, a step player (play / pause / step back / speed), an animated UML class diagram, a runtime object diagram, C# code whose running lines light up at each step, and a console |
| **Quiz** | 5 questions with explanations; 80%+ marks the pattern complete |

There is also a **"Which pattern fits?"** challenge with real-world scenarios. Progress and theme are stored in `localStorage`.

## Run locally

No build step and no dependencies. Serve the folder over HTTP (a service worker needs http/https):

```bash
python3 -m http.server 8080
# or: npx serve .
```

Open http://localhost:8080. To install, use the browser's **Install app** button (Chrome/Edge) or **Share → Add to Home Screen** (iOS Safari).

## Deploy

Any static host works. For GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*.

## Project structure

```
index.html              App shell
manifest.webmanifest    PWA manifest
sw.js                   Service worker (precache + offline). Bump VERSION on every release.
css/app.css             All styles, light/dark themes, responsive layout
js/catalog.js           Sections and the full list of patterns (available + planned)
js/engine.js            Diagram renderer, animated messages, C# highlighter, step player ("lab")
js/app.js               Routing, views, quizzes, progress, theme, install
js/patterns/*.js        One file per pattern
js/principles/*.js      One file per SOLID principle
js/without/*.js         "Without the pattern" comparisons (+ diagrams.js for their class diagrams)
js/compare.js           Side-by-side change-request component
js/theory.js            Overview texts, timelines, SOLID matrix, SOLID challenge
js/help.js              Help sections (#/help/<id>), About page and app version
js/figures.js           Clickable SVG figures ("The big picture" for architecture, notation and examples for UML)
js/umlkit.js            DPS.uk: UML shape helpers (classes, lifelines, states, nodes...) used by the figures
js/build.js             The "Step by step" diagram builder tab
js/uml/*.js             One file per UML diagram page (kind: 'diagram')
js/glossary.js          Glossary terms: [[term]] and {{pattern}} links inside definitions
icons/                  App icons
```

## Adding a pattern

1. Create `js/patterns/<id>.js` and call `DPS.registerPattern({...})` (copy an existing one). The `id` must match the entry in `js/catalog.js`.
2. Provide `learn`, `uml` (nodes and edges), `code(state)`, `runtime(state)`, `controls(api)`, `actions` (each returns a list of steps) and `quiz`.
3. In `code`, end a line with `// @tag` to let steps highlight it via `lines: ['tag']`.
4. Add the script to `index.html` and to `ASSETS` in `sw.js`, then bump `VERSION`.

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
