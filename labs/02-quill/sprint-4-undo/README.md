# Sprint 4: Undo everything

> Every edit is a command; some undo by inverse, some by snapshot; macros are all or nothing.

Difficulty 8/10 · 5–6 hours · Practices: command, memento, combo-undo, composite

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/quill-4

## Ticket QL-58 — Undo. Please. Everyone is asking.

_From: Eleni, lead writer_

Writers lose work every day. We need undo and redo for: inserting a block, deleting a block (including a whole section with everything in it), editing a paragraph, and “replace all”.

Some details from usability testing:

- Typing “fix” letter by letter is _one_ undo step, not three. Typing in a different paragraph starts a new step.

- After undoing, doing something new throws away the redo history (like every editor).

- The menu shows “Undo Typing”, “Undo Add subsection”, and so on.

- Petros wants “macros” (several edits as one step). If any step of a macro fails, the document must be exactly as before, and nothing appears in the history.

## Acceptance criteria

- [ ] Insert, delete (with whole subtrees) and text edits can be undone and redone; deleted nodes return to the same position.
- [ ] A new command clears the redo history; undo with an empty history does nothing.
- [ ] Consecutive edits of the same paragraph merge into one step; another paragraph starts a new step.
- [ ] Replace-all is undone by restoring a snapshot; a snapshot is not affected by later edits.
- [ ] A macro is one step, undone in reverse order, with a name shown in the undo label.
- [ ] A failing macro leaves the document and the history unchanged.

## How to work

```bash
cd starter
dotnet test Quill.Tests   # regression suite: green now, must stay green
dotnet test Quill.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
