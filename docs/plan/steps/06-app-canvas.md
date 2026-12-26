# Step 06 — Notes, links, ideas

**Repo:** `notinger` · **Stage:** v1 · **Depends on:** 03, 04, 05

## Goal

The first usable version: place notes, link them, wrap them into ideas, peek and enter.

## Read first

- `01-system.md` §2, §3 "On a canvas" and §7.
- `03-app.md` §3–5.

## Do

1. **`derived/`**, plain functions with tests:
   - `breadcrumbOf(notes, id)`;
   - `visibleLinksOn(canvasId, notes, links)`, as in `03-app.md` §4;
   - `firstLineOf(text)`, without markdown signs;
   - `markdownOf(ids)`: notes in reading order (top to bottom, then left to right), an idea as a heading with its contents below.
2. **`commands/`**, each one undo step: create, move, resize, link, label a link, delete, wrap, unwrap, paste.
   - Delete removes everything inside an idea and every link that touches a removed note. `subtreeIdsOf` in the library finds the contents.
   - Wrap and unwrap follow `03-app.md` §4. Links between two notes are never rewritten.
3. **Entries:** one grouped list for the canvas, given to `useShortcuts`, the item menu and the canvas menu. Keys as in `01-system.md` §7.
4. **Views:**
   - `NoteCard` renders `Markdown`; it fades out at the bottom when the text is longer than the card. Double-click edits in place in a `Textarea`; leaving the field saves, Escape cancels. A new note left empty is removed.
   - `IdeaTag` shows the summary and how many things are inside. Clicking opens the peek.
   - The peek is the same `CanvasView` with another `parentId`, so everything works in it. It has an Enter button and a close button.
5. **The active canvas:** with peeks open, commands go to the canvas clicked last. It's visibly marked when there is more than one.
6. **Addresses:** `#/` and `#/<id>` through `useHashRoute`. In v1, a note's address shows its canvas with the note selected. An unknown id shows a message with a link to the first canvas.
7. **Open ideas** are remembered per device with `useLocalStorageState`. Ids of deleted ideas are dropped.
8. **Paste:** when the text is exactly what was last copied in this tab, restore the notes with their links and arrangement, under new ids. Otherwise it becomes one note.
9. **First start:** an empty canvas says how to begin ("Double-click to write a note").

## Tests

- Wrap, then unwrap: positions, parents and links are as before. Also after moving the idea in between: the arrangement is the same, shifted by the same distance.
- Wrap inside a wrap, then unwrap the outer one, then the inner one. And in the other order.
- `visibleLinksOn`: both ends here; one end two levels down; both ends in the same idea (hidden outside, shown inside); two links to one idea (one line, count 2).
- Delete an idea with contents, then undo: everything returns, links included.
- Ctrl + − on: one note, several notes, an open idea, one closed idea (nothing happens).
- Copy, paste: new ids, and the pasted links join the pasted notes.

## Done when

You can build a small three-level canvas using only the keyboard shortcuts and the mouse, reload, and find it as you left it. Look at it on a phone width too: reading, peeking and entering work.

## Out of scope

Documents and wraps in text (08–10), find (07). Until step 10, "Open as document" isn't in the menu and Enter on a note edits it in place.
