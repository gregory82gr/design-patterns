# Project 2: Quill document editor (intermediate)

Quill stores documents as lines with a tiny markup (`#` headings, `![alt](url)` images, paragraphs), and every feature re-parses those lines. Over five sprints you build a document model, then add export formats, search, undo and templates. The tickets describe behavior; only the spec tests name the API.

| Sprint | Ticket | Focus | Difficulty |
| --- | --- | --- | --- |
| [1 From lines to a tree](sprint-1-tree) | Word count per section, safe moves | Composite, invariants | 5/10 |
| [2 Export everywhere](sprint-2-export) | Escaped HTML, Markdown round trip, statistics | Visitor, double dispatch | 6/10 |
| [3 Walk the tree](sprint-3-traverse) | Search, numbered TOC, a 100,000-level document | Iterator (`yield`, explicit stack) | 7/10 |
| [4 Undo everything](sprint-4-undo) | Undo/redo, typing merges, atomic macros | Command + Memento | 8/10 |
| [5 Templates](sprint-5-templates) | Templates with placeholders, duplicate section | Prototype | 7/10 |

By sprint 5, `Quill.Tests` and `Quill.Spec` hold 55 tests.

Full sprints with diagnosis, design diagrams, hints and code review: https://gregory82gr.github.io/design-patterns/#/labs/lab-quill
