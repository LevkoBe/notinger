# Notinger: planning roadmap

"Notinger" is a working name.

## The idea

Plain-text notes stop working once the material gets complex: everything sits on one level, so the reader has to hold all of it at once. Notinger adds levels. Notes are placed in space, and any part of them can be wrapped into a few words and opened again when the detail is needed.

## What to build, in which order

| Stage | Feature | What you can do at the end | Why here |
| --- | --- | --- | --- |
| v1 | **Space**, and Abstraction on the canvas | Place notes, connect them, wrap a group into an idea, peek into it or enter it | Everything else needs a place to live. It's usable by itself. |
| v2 | **Abstraction** in text | Write a document in a comfortable markdown editor, wrap any selected text into a summary, toggle it with a click | The feature other note apps lack. It needs an editor, so it gets its own stage. |
| v3 | **Activation**: Insight | Send a selection to an AI agent: wrap this text for me, answer a question about it | Turns an existing conspect into a layered one without the manual work. |
| v4 | **Activation**: Verification | Review your wraps as flash cards | Almost free: a wrap already has a front (summary) and a back (detail). |
| v5 | **Visualization** | Databases, sketches, diagrams | The largest area and the least specific to this app. Connectors and markdown tables already come in v1. |

v1 and v2 are the product. If time runs out after v2, the app still does what it was made for.

## Decisions

| Topic | Decision |
| --- | --- |
| One operation | "Collapse", "wrap" and "turn into an idea" are the same operation, **wrap**: take a selection, give it a summary, show the summary in its place. In text it makes a wrap; on the canvas it makes an idea. |
| Two kinds, not three | A **note** holds text, an **idea** holds a canvas. A "document" is a note opened full-screen, so nothing has to be converted. |
| Edit or Interact | A document is in one of two modes, never both. **Edit** changes the text and makes wraps. **Interact** shows the rendered text and opens or closes wraps. |
| Wraps live in the text | A wrap is written into the note's markdown, so it survives edits, copying and export ([02 §3](02-library.md)). |
| Folds are a view | Whether something is open or closed is remembered per device. It isn't content, and undo ignores it. |
| Library first | The app holds the schema, the commands, the agents' prompts and the texts. All UI goes into c7one, as in reward-system. |
| Storage | On this device only, in IndexedDB. A backup file is the way to move or keep a copy. |
| Locales | `en` and `uk` from the start. |

## Documents

1. [01-system.md](01-system.md): what the app does, with no tech.
2. [02-library.md](02-library.md): what c7one gains.
3. [03-app.md](03-app.md): the app as a description.
4. [steps/](steps/README.md): one brief per implementation session, for v1 and v2. Briefs for v3–v5 are written once v2 is in use.

## What could go wrong

- **A peek is a canvas inside a canvas.** Zooming and dragging must go to the right one. Step 04 tests this before building anything on it, and names a fallback.
- **Notes live in one browser.** Clearing its data deletes them. Hence the backup in step 05, before there is anything to lose.

## Status

01–03 are accepted. The briefs for v1 and v2 are written. No code yet. The app's name is still open.
