# Sprint 2: Export everywhere

> New operations every month, nodes that must not change: Visitor and double dispatch.

Difficulty 6/10 · 4–5 hours · Practices: visitor, ocp, composite

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/quill-2

## Ticket QL-27 — Markdown export, statistics, and a broken HTML page

_From: Eleni, lead writer_

Three things:

- A writer typed “Use <b> for bold” and the HTML export produced bold text and broke the page. HTML export must escape `& < > "`, in text and in attributes.

- We need Markdown export, and exporting then importing must give the same document back.

- Statistics per document or section: words, paragraphs, images, sections, and nesting depth.

Petros adds: “PDF and DOCX export are on the roadmap. Whatever you do, adding a format must not mean touching Paragraph, Image and Section again.”

## Acceptance criteria

- [ ] HTML export escapes special characters in text and attributes.
- [ ] Markdown export of a parsed document reproduces the input exactly; a built tree survives export and re-import.
- [ ] Statistics combine children’s values (sum, and max for depth) and work on any node.
- [ ] An operation written outside the Quill project (in the test) runs over the tree without changing node classes.
- [ ] Calling the operation through a variable of static type Node runs the method for the runtime type.
- [ ] The outline comes from an operation of the same kind; the old facade output is unchanged.

## How to work

```bash
cd starter
dotnet test Quill.Tests   # regression suite: green now, must stay green
dotnet test Quill.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
