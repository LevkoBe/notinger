# 03 — App description

The app as declarations. `#N` points to [02-library.md](02-library.md).

## 1. Setup

The same stack as reward-system: Vite, React 19, TypeScript, Tailwind v4, its own git repo. The library is linked with `file:../c7one-dev`.

The app runs locally, with no deploy workflow. Two settings protect the notes:

- **One fixed port** for `npm run dev` and `npm run preview`, with `strictPort`. Browser storage belongs to one address, so on another port the app would open empty, as if the notes were lost.
- **Persistent storage.** On start, the app calls `navigator.storage.persist()`, which asks the browser not to clear the notes when the disk runs low.

## 2. Files

```
notinger/src/
  main.tsx        providers
  App.tsx         breadcrumb bar + the open canvas or document
  i18n/           en, uk
  data/           schema, createData
  derived/        pure reads: breadcrumb, visible links, matches, cards
  commands/       writes: wrap, unwrap, link, paste, delete
  agents/         v3+: one file per agent
  views/          CanvasView, DocumentView, NoteCard, IdeaTag
```

The app has no styling of its own. When something looks wrong, the fix goes into the library.

## 3. Schema

```ts
const schema = defineSchema({
  notes: table({
    kind: field.choice(["note", "idea"]),
    text: field.text(),
    parentId: field.ref("notes").optional(),
    x: field.number(),
    y: field.number(),
    width: field.number().optional(),
  }, { parentField: "parentId" }),

  links: table({
    fromId: field.ref("notes"),
    toId: field.ref("notes"),
    label: field.text().optional(),
  }),

  reviews: table({            // v4
    noteId: field.ref("notes"),
    wrapId: field.text().optional(),
    state: field.json<ReviewState>(),
  }),
});
```

- **One table for notes and ideas.** An idea's `text` is its summary; its contents are the rows whose `parentId` is the idea. A row without a parent is on the first canvas.
- **`x` and `y` are relative to the parent canvas**, so moving an idea never touches what's inside it.
- **There is no title.** The breadcrumb and search results use the first line of `text`.
- **Folds aren't here.** Open ideas and wraps are kept per device in `useLocalStorageState`.

## 4. How the main actions work

**Wrap a selection on a canvas** (one undo step)

1. Insert an idea at the centre of the selection, in the same parent.
2. Give each selected note `parentId = idea`, and shift its position to keep the arrangement.
3. Leave the links untouched.

**Unwrap** does the reverse: shift the contents back by the idea's position, give them its parent, delete the idea.

**Which links to draw.** A link always joins the two original notes. On a canvas, each end is shown at whichever ancestor sits on that canvas:

```ts
function visibleLinksOn(canvasId, notes, links) {
  // each end → its ancestor that is a direct child of canvasId
  // drop the link if an end has none, or if both ends are the same
  // merge links that join the same pair, and count them
}
```

This is why wrapping never has to rewrite a link, and unwrapping can't lose one. The one exception is a link drawn to the idea itself: unwrapping deletes the idea, so that link goes with it. Undo restores both.

**Wrap a selection in text** (in Edit) puts the markers around it and gives it a new id. It's an ordinary text edit, done by the library's editor.

**Turn a wrap into an idea** (one undo step)

1. Insert an idea next to the document's note, in the same parent, with the wrap's summary as its text.
2. Insert a note inside it with the wrap's detail, nested wraps included.
3. Replace the wrap in the document with a link: `[summary](#/<ideaId>)`.

**AI wraps** come back as the same text with markers. Remove the markers and compare with the original: if they differ, the result is rejected.

## 5. Screens

| Address | Shows |
| --- | --- |
| `#/` | The first canvas |
| `#/<id>` | An idea's canvas, or a note as a document, depending on its kind |

Each has the breadcrumb on top, with find, undo, redo and settings at its end. The breadcrumb is read from `parentId`, so reloading and Back always work.

## 6. Agents (v3)

```ts
interface Selection { noteIds: string[]; markdown: string }

type AgentResult =
  | { kind: "reply"; markdown: string }
  | { kind: "note"; markdown: string }
  | { kind: "wraps"; markdown: string };

abstract class Agent {
  abstract run(selection: Selection): Promise<AgentResult>;
}
```

- Each AI agent is a prompt plus a result kind.
- A result's `kind` decides how it's shown, never which agent made it.
- Review (v4) starts from the same menu, but opens a session instead of returning a result. Whether that's a fourth kind is decided when v4 is planned.
- Agents start in the app. They move to the library when a second app needs them.

## 7. Backup

Settings has Export and Import, from v1. Notes that exist only in one browser need a way out from the first day. The file holds every table with its version, so an old backup still loads after the schema changes. Import adds the file as a new idea on the open canvas, as one undo step. It gives every note a new id, so the same file can be imported twice. Restoring a lost notebook is an import followed by Unwrap.

## 8. How we know v1 and v2 work

Take a real conspect that is hard to read today. Rebuild it in Notinger. After a week, reopen it: the main thought should be clear from the top level alone, and any detail should be a few clicks away.

## Answered questions

1. **One notebook, or several separate ones?** One. An idea on the first canvas already works as a notebook.
2. **Can the same note appear in two places?** Not now. A link covers most cases.
3. **React Flow and CodeMirror as library dependencies?** Yes, both.
4. **Which AI provider first?** Gemini.
5. **Several devices?** No. This is a local app.
