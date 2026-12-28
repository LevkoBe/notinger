# Notinger

A local note app for complex material: notes on an endless canvas, linked and wrapped into ideas. The plan is in [docs/plan/](docs/plan/). What can go wrong, and when it gets slow, is in [docs/limits.md](docs/limits.md).

## Run it

The library is linked from the folder next to this one, so build it first:

```sh
cd ../c7one-dev && npm install && npm run build
cd ../notinger && npm install
npm run build && npm run preview
```

Then open <http://localhost:7412>. While working on the app, use `npm run dev` instead: same address, same notes.

`npm run test` runs the tests.

## Use it

- **Write:** double-click empty space, or right-click and choose *New note*. Notes are markdown. Double-click a note to edit it on the canvas. Text saves itself, and one undo takes back everything written in one go.
- **Read and study:** select a note and press Enter to open it as a document. It is either *Interact* or *Edit*; Ctrl + E switches, Escape goes back. In Edit, the last toolbar button before the help wraps the selected text into a short summary. In Interact, click a summary to open it. Ctrl + Shift + `+` and `-` open and close all of them.
- **Move a detail out:** in a document, right-click a wrap and choose *Turn into an idea*. The text moves to a new idea next to the note, and a link stays in its place. Click the link to peek inside.
- **Link:** drag from a dot on a note's edge to another note.
- **Wrap:** select notes and press Ctrl + −. They become one idea with a summary. Click it to peek inside, or press Enter to go in; Escape goes back up.
- **Find:** press Ctrl + F. It searches this canvas and everything inside its ideas. Enter goes to the next match and opens the ideas on the way. In a document it searches that text only.
- The right-click menu lists every command with its keys.

## Don't change the port

The notes live in the browser's storage, and that storage belongs to one exact address, port included. On any other port, or on `127.0.0.1` instead of `localhost`, Notinger opens empty, as if the notes were lost. They aren't: they are still at the old address.

So the port is fixed in `vite.config.ts`, for `dev` and `preview` alike. If something else uses it, the start fails instead of moving to another port. Stop the other program and start again.

If the port ever has to change: **export a backup** in the settings first, change the port, then import the file at the new address.

## Ready-made notes

`seeds/` holds files to import. `c7one.json` is a conspectus of the C7ONE course: one idea per level, with schemes and questions. After the import the notes are yours to edit, and the file stays as it was.

## Backup

Settings → Backup. **Export notes** saves every note and link into one file, `notinger-<date>.json`. **Import a file** adds a file's notes to the canvas you have open, inside a new idea named after the file. Your own notes don't change, and one undo takes the import back. To restore a lost notebook, import its file on the empty first canvas, then right-click the new idea and choose *Unwrap*. The Export and Import buttons at the top of the settings are for the look only, not for notes. The notes exist only in this browser, so export now and then.
