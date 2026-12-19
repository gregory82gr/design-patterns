# Sprint 3: Walk the tree

> Lazy, composable traversals with yield, and why recursion is not always your friend.

Difficulty 7/10 · 4 hours · Practices: iterator, composite

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/quill-3

## Ticket QL-41 — Search, table of contents, and the legal manual

_From: Eleni, lead writer_

Writers want to search (“all paragraphs longer than 40 words”, “the first image in chapter 3”) and a numbered table of contents: 1, 1.1, 1.2, 1.2.1, 2… numbered by how sections are nested, not by how many # signs someone typed.

Also: the legal team imported their contract archive and Quill **crashed**. One generated document nests sections 100,000 levels deep. We can’t fix their generator, so Quill must cope.

Petros: “I don’t want another visitor for every search. Give me something LINQ can work with.”

## Acceptance criteria

- [ ] Depth-first (pre-order) and breadth-first traversals from any node.
- [ ] Traversals are lazy: a traversal created before a change sees the change when enumerated.
- [ ] Searches are written with LINQ over traversals.
- [ ] Ancestors go from the parent up to the document.
- [ ] The table of contents numbers sections by nesting and links each entry to its section.
- [ ] A 100,000-level document can be traversed without crashing.

## How to work

```bash
cd starter
dotnet test Quill.Tests   # regression suite: green now, must stay green
dotnet test Quill.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
