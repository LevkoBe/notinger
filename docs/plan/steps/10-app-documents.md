# Step 10 — Documents in the app

**Repo:** `notinger` · **Stage:** v2 · **Depends on:** 07, 09

## Goal

Open a note as a document, edit or interact, and turn a wrap into an idea.

## Read first

- `01-system.md` §3 "From text to canvas", §4 and §7.
- `03-app.md` §4 and §5.

## Do

1. **`DocumentView`** at `#/<id>` of a note: the breadcrumb bar and one `MarkdownDocument`. A note with text opens in Interact, an empty one in Edit. Load it only when needed, so the canvas starts without CodeMirror.
2. **"Open as document"** joins the note's menu, and Enter now opens the note. Double-click still edits in place.
3. **Cards:** `NoteCard`'s `Textarea` becomes `MarkdownEditor` with `hasToolbar={false}`. Wraps in a card open and close on a click, and don't start a drag or a selection.
4. **Saving:** text is saved shortly after typing pauses, on leaving Edit, and when the page is hidden or closed. Every save of one editing session uses the same `mergeKey`, so on the canvas one undo takes back the whole session. A new session gets a new key.
5. **Open wraps** are remembered per device, by note id and wrap id. The card and the document share them.
6. **"Turn into an idea"** in a wrap's menu in Interact, as one undo step (`03-app.md` §4). Place the idea to the right of the document's note, where nothing is yet.
7. **Links to ideas:** a link to `#/<ideaId>` in any text shows an idea icon. Clicking it peeks: the idea's canvas in a `Modal`, with an Enter button. If the idea was deleted, the link is dimmed and says so.
8. **Find in a document:** Ctrl + F uses the same `FindBar`, on this text only, in both modes.
9. **Keys in Interact:** Ctrl + ± for the focused wrap, with Shift for every wrap. On the canvas, "open every level" includes the wraps in the selected cards.

## Tests

- An editing session with several saves is undone at once from the canvas; two sessions take two undos.
- Turn a wrap with nested wraps into an idea: the new note keeps them, and the document has a link. Undo brings back exactly the old text and removes the idea.
- Closing the tab right after typing loses nothing.
- Remembered wraps of a deleted note are dropped.

## Done when

The check from `03-app.md` §8: take a real conspect that is hard to read today, rebuild it here, and reopen it. Write down what got in the way; that list decides what comes before v3.

## Out of scope

AI, flash cards.
