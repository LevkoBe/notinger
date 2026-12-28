# 01 — System description

What Notinger is and does, with no tech.

## 1. Vocabulary

| Term | Meaning |
| --- | --- |
| Canvas | An endless surface that holds notes, ideas and links. |
| Note | A piece of markdown text placed on a canvas. |
| Document | A note opened full-screen, in Edit or in Interact (§4). |
| Idea | A wrapped canvas. From outside it's a tag with a summary; inside it's a canvas of its own. |
| Link | A line between two things, with an optional label. |
| Wrap | Text with a summary: shows either the summary or the detail. Also the action that makes one. |
| Summary | The few words that stand for the detail. |
| Agent | Something that takes a selection and does something with it. Not necessarily AI. |

## 2. Space

- The app opens on a canvas. Double-click an empty spot to write a note there.
- Drag to move, drag an edge to resize, drag from a handle to link. Drag over empty space to select several things; hold Space and drag to pan.
- Notes show rendered markdown, and their wraps open and close on a click. Double-click edits the text in place; **Open** shows the note as a document.
- A note taller than its card fades out at the bottom.
- Deleting something deletes its links. Undo brings all of it back.

## 3. Abstraction

One operation at two scales:

| | In text | On a canvas |
| --- | --- | --- |
| Select | some text | some notes, ideas and links |
| Wrap | the summary replaces the text | a tag replaces the group |
| Open | the detail appears in place | the contents appear in a frame |
| Unwrap | the text returns, the summary goes | the contents return to this canvas |

Right after wrapping, the cursor is in the summary, ready to type.

### In text

- You make a wrap in Edit and use it in Interact (§4).
- Closed, a wrap shows its summary with an outline. Open, it shows the detail with the same outline. A click toggles it.
- Wraps nest: a paragraph can hold wrapped sentences that hold wrapped terms. The outline style shows the level, as in *Free-Solo Field Anatomy* (word, expression, block).
- Hovering an outline highlights it, so you can see what a click would toggle.
- Wraps never cross each other. A selection that cuts through a wrap grows to include all of it.
- **Difference from the example page:** there, the code stays visible and the explanation appears in a side panel. Here, the summary *replaces* the detail. The side panel is left out: it would be a second way to do the same thing.

### On a canvas

An idea can be looked at in three ways:

1. **Tag:** the summary only.
2. **Peek:** a frame opens at the tag, above its neighbours, with the contents live and editable. This is the "small view". Several can be open at once.
3. **Enter:** the idea's canvas replaces the screen, and the breadcrumb grows by one. Browser Back returns.

- Wrapping keeps the arrangement. Unwrapping puts everything back in the same arrangement, around wherever the tag is now.
- Turning a single note into an idea is just wrapping one note.
- **Links survive wrapping.** If A is linked to B and B gets wrapped, the line goes to the tag. Several links to the same tag show as one line with a count. Unwrapping restores each of them.

### From text to canvas

Any wrap can become an idea, from its right-click menu in Interact. A new idea appears next to the document's note, with the wrap's summary as its own. The detail moves into a first note inside, and the document keeps a link that shows the summary and peeks into the idea on click. The text lives in one place, so there are never two versions to keep in step.

## 4. Documents: Edit or Interact

A document is always in exactly one mode. One switch at the top changes it, and so does Ctrl + E. A note with text opens in Interact, an empty one in Edit.

| | Interact | Edit |
| --- | --- | --- |
| Shows | The rendered text | The markdown source, lightly formatted |
| A click | Opens or closes a wrap | Places the cursor |
| Wraps | Closed or open | Always fully visible, with dimmed markers |
| Changes the text | Never | Yes |

**Edit** should suit someone who knows markdown and someone who doesn't:

- **The source looks like its result.** Headings are larger, bold is bold, italic is italic, links and code are coloured, and the markdown signs are dimmed.
- **A toolbar** with heading, bold, italic, list, checklist, quote, code, link, table and wrap. Each button works on the selection and shows its shortcut. Pressing it again removes the formatting.
- **Typing helps:** Enter continues a list, Tab indents an item, and pasting a web address over a selection makes a link.
- **Help** opens a short guide: every formatting rule as you type it, next to what it becomes.

Text is saved as you type. While you're in Edit, undo goes back through your typing. Once you leave, the whole editing session is one undo step.

## 5. Activation

- Select something, choose an agent, get a result. The selection can be text, notes or whole ideas.
- An agent can answer in one of three ways: a **reply** to read, a **new note** placed next to the selection and linked to it, or **wraps** added to the text.
- Nothing an agent makes is final. It lands as one undoable step.

### Insight (AI)

- **Wrap this for me:** adds nested summaries to a text. It may only add wraps, never change a word; the app checks this and rejects a result that fails.
- **Explain**, **Ask a question**, **Suggest a summary**.
- The user brings their own API key, which stays on the device. Before the first request, the app says that the selected text will be sent to that provider. Without a key, everything else works.

### Verification

- Every wrap is a flash card: the summary is the front, the detail is the back. Ideas work the same way.
- Start a review from a selection, a document or an idea; it covers everything inside.
- The answers decide when each card comes back (spaced repetition).
- A switch turns the cards around, detail → summary, to practise naming a thing from its description.

## 6. Visualization

Already there from v1: links with labels, markdown tables. Later, each as its own thing on the canvas:

- a database (rows with typed columns, shown as a table or a board);
- a freehand sketch;
- a diagram written in DigraVinci's `.dg`.

## 7. Keys

On a canvas:

| Keys | Something selected | Nothing selected |
| --- | --- | --- |
| Ctrl + − | Close what's open; if nothing is open, wrap the selection | Zoom out |
| Ctrl + + | Open it one level | Zoom in |
| Ctrl + Shift + − | Close every level of it | Close everything here |
| Ctrl + Shift + + | Open every level of it | Open everything here |
| Ctrl + C / X | Copy, cut | — |
| Ctrl + V | Paste at the pointer | Paste at the pointer |
| Enter | Open the note as a document, or enter the idea | — |
| Escape | Clear the selection | Go up one level |
| Delete | Delete | — |

One closed idea by itself is already wrapped, so Ctrl + − leaves it as it is.

In a document:

| Keys | Interact | Edit |
| --- | --- | --- |
| Ctrl + E | Switch to Edit | Switch to Interact |
| Ctrl + − | Close the focused wrap | Wrap the selected text |
| Ctrl + + | Open the focused wrap | — |
| Ctrl + Shift + − / + | Close or open every wrap | — |
| Ctrl + B / I / K | — | Bold, italic, link |
| Escape | Go to the canvas the note is on | Switch to Interact |

Everywhere: Ctrl + Z and Ctrl + Shift + Z undo and redo, Ctrl + F finds.

- On most keyboards "+" is itself Shift + "=". So **Ctrl + =** counts as Ctrl + +, as in browsers, and **Ctrl + Shift + =** opens every level.
- Copying gives markdown, so it pastes into other apps. Pasting text makes a note; pasting something copied here restores it with its links and positions.
- The same commands are in the right-click menu, with their keys shown.

## 8. Find

- Searches this canvas and everything inside it, at any depth, with a regex switch.
- A match in something closed shows where it is ("Graphs › Trees › AVL"). Going to it opens the way there.

## 9. Backup

Everything lives in this browser on this device. Settings has **Export** (one file with all notes and links) and **Import**, which adds a file's notes to the open canvas as a new idea. It never changes the notes that are there, and can be undone.

## 10. Not planned

Moving notes between devices automatically, several people editing at once, user-made plugins, publishing pages.

## Answered questions

1. **Is a "document" just an opened note?** Yes. There are two kinds of thing: note and idea.
2. **Is a collapsed group on the canvas the same thing as an idea?** Yes.
3. **When a wrap becomes an idea, does the text move or get copied?** It moves, and a link stays behind.
4. **Do documents open with every wrap closed, or as you left them?** Closed the first time, then as you left them.
5. **What do Ctrl + + and Ctrl + − do?** Open and close for a selection, zoom without one. Shift means "every level".
6. **Do wraps look different by size or by depth?** By depth.
7. **Phone?** Reading and peeking come first.
8. **Can you edit and interact at the same time?** No. A document is in one mode or the other, and wraps are made in Edit.

Still open: the app's name. One suggestion is *Foldnote*.
