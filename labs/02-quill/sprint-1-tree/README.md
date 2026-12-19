# Sprint 1: From lines to a tree

> Model sections, paragraphs and images as a Composite that protects its own shape.

Difficulty 5/10 · 4–5 hours · Practices: composite, srp, uml-object

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/quill-1

## Ticket QL-12 — Word count per section, and "move this section"

_From: Eleni, lead writer_

Writers need word counts per section (editors pay per section), and next we want to move a section with everything in it. Petros says that is impossible while a document is “just a list of lines”.

Please introduce a real document model: headings open sections, deeper headings open subsections, and paragraphs and images belong to the section they appear in. Text before the first heading belongs to the document itself. A heading may skip levels (`#` then `###`); that is a subsection all the same.

Moving things around must not corrupt a document: a block cannot be in two places at once, and a section cannot end up inside itself.

## Acceptance criteria

- [ ] Parsing builds nested sections from heading levels; same-level headings are siblings.
- [ ] A heading that skips levels nests under the open section.
- [ ] Content before the first heading belongs to the document (level 0, empty title).
- [ ] Word count works on any node, from one paragraph to the whole document.
- [ ] Adding a node sets its parent; removing it clears the parent; insert respects the index.
- [ ] Adding a node that already has a parent fails; so does putting a section inside itself or its own descendant.
- [ ] The old `DocumentTool` API produces exactly the same results, now on top of the tree.

## Constraints

- Children are exposed read-only. All changes go through `Add`, `Insert` and `Remove`, so the invariants cannot be bypassed.

## How to work

```bash
cd starter
dotnet test Quill.Tests   # regression suite: green now, must stay green
dotnet test Quill.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
