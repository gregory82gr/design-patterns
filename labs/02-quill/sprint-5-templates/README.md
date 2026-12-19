# Sprint 5: Templates

> Copy a subtree so that copy and original never affect each other, and give the copy its own identity.

Difficulty 7/10 · 4 hours · Practices: prototype, composite, iterator, command

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/quill-5

## Ticket QL-73 — Templates and "Duplicate section"

_From: Eleni, lead writer_

Half of our documents start with the same sections: “Meeting with {{customer}}”, “Release notes for {{version}}”. We want a template library:

- Register any section as a template under a name (names are case-insensitive).

- Create a new section from a template, optionally filling `{{placeholders}}`.

- Inserting a template into a document is undoable like any other insert.

Also “Duplicate section” and “Duplicate document” in the menu.

Bug report from the beta: “I duplicated a section, edited the copy, and the original changed too.” Make sure that cannot happen.

## Acceptance criteria

- [ ] A clone shares no node with its original and exports identically.
- [ ] Changing the clone (structure or text) never changes the original.
- [ ] Clones get new ids everywhere in the subtree and have no parent.
- [ ] A clone can be added next to its original.
- [ ] Cloning keeps the static type (a cloned Paragraph is a Paragraph, a cloned Document is a Document) without casts.
- [ ] Templates fill placeholders in the copy only; the library keeps its own copy of what was registered; each created section is independent.
- [ ] Unknown template names are reported by name; inserting a template is undoable.

## How to work

```bash
cd starter
dotnet test Quill.Tests   # regression suite: green now, must stay green
dotnet test Quill.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
