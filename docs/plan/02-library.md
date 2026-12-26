# 02 — Library additions

What c7one gains so that Notinger stays a description. Nothing here knows about "ideas" or "insight". The type sketches are starting points: contracts stay yours to write.

## Overview

| # | Addition | Where | Engine | Stage |
| --- | --- | --- | --- | --- |
| 1 | Undo, grouped changes, backup, IndexedDB | `capabilities/data` | none | v1 |
| 2 | Whiteboard | new `capabilities/whiteboard` | `@xyflow/react` | v1 |
| 3 | Wraps in markdown | `capabilities/markdown` | `marked` (already in) | v2 |
| 4 | Markdown editor and document | `capabilities/markdown/editor`, own subpath | CodeMirror 6 | v2 |
| 5 | Working shortcuts on entries | `components/4-lists` | none | v1 |
| 6 | Find bar | `components/5-widgets` | none | v1 |
| 7 | AI connection | new `capabilities/ai` | none (`fetch`) | v3 |
| 8 | Flash cards | new `capabilities/review` | `ts-fsrs` | v4 |

**Used as is:** `Breadcrumb`, `useHashRoute`, `ContextMenu`, `Kbd`, `Modal`, `DraftTextInput`, `Table`, `Board`, `DrawingPad`, `SettingsModalButton`, `createData`, `createI18n`.

## 1. Data: undo, groups, backup, IndexedDB

Four gaps in what's there today:

- **There is no undo**, and it can't be added from outside: `insert` always assigns a new id, so a deleted note would return under another id and lose its links. Undo has to live in `DataStore`.
- **Each write stands alone.** Wrapping five notes is one insert and five updates, and has to be one undo step.
- **A backup can't be restored**, for the same reason: every row would get a new id.
- **`LocalSource` rewrites a whole table on every change** and is limited by `localStorage` (about 5 MB in most browsers). That's fine for claims and orders, not for a library of notes.

```ts
const { inOneStep, undo, redo, canUndo, canRedo } = useHistory();
inOneStep(() => { … });
inOneStep(() => { … }, { mergeKey });   // joins the previous step if it had the same key

const { readBackup, restoreBackup } = useBackup();

<DataProvider source={new IndexedDbSource("notinger")}>
```

`IndexedDbSource` extends `Source` and overrides `writeChanges` to store only the touched rows. The `mergeKey` turns a whole editing session into one undo step, although it saves many times. Undo covers changes made in this tab, never ones that arrive from another.

## 2. Whiteboard

`NoteCanvas` in `dnd` covers the basics: create a note on click, drag one note. It has no zoom, links, multi-selection, resizing or negative coordinates. Whiteboard **replaces** it. Only its lab page uses it today, which also shows dragging a note onto a `Board`. That drag goes away unless you want to keep it; step 04 asks first.

```tsx
<Whiteboard
  items={items}                 // { id, x, y, width? }
  links={links}                 // { id, from, to, label? }
  renderItem={(item) => …}
  onMove onResize onLink onCreate onOpen onCopy onPaste
  itemMenu={(item) => …}
  selectedIds onSelectedIdsChange
  viewRef={view}                // zoomIn, zoomOut, fit, reveal(id)
/>
```

- **API case 3.** An item has no default look, so `renderItem` is required, as in `Collection`.
- **Engine: `@xyflow/react` (React Flow).** It covers pan, zoom, selection, handles, edges and drawing only what's visible. Notes stay ordinary React components, so themes work.

| Option | Verdict |
| --- | --- |
| `@xyflow/react` | **Recommended.** MIT, 1.3 MB unpacked, close to `@dnd-kit/core` (1.1 MB) |
| `tldraw` | A whole app: 16.7 MB unpacked, its own licence and its own look |
| Extend `NoteCanvas` and `PanZoomView` | No new dependency, but it means writing the engine ourselves, which `AGENTS.md` rules out |

- **To prove first:** a whiteboard inside a whiteboard (peek), and that it works with `Box` and motion.
- **Naming:** the `/canvas` entry already means panels, and `Board` is the kanban board. Hence "whiteboard".

## 3. Wraps in markdown

A wrap is part of the text, in the style of the proposed markdown directives syntax:

```md
A :wrap[tree where every node has at most two children]{#k3 summary="binary tree"} is …

:::wrap{#k7 summary="Why AVL trees stay balanced"}
Several paragraphs, lists, tables, other wraps.
:::
```

- **Why in the text** and not as positions stored beside it: positions break on every edit, and get lost when text is copied. The example page keeps its layers in the text for the same reason (`«x-dup-check|…»`), and AI models can write this form directly.
- **The id** lets the app remember folds and flash card history after the text around it changes.
- **`marked` extensions do the parsing**: one inline, one block. **One function, `wrapRangesOf(text)`, says where the wraps are.** Dimming the markers, growing a selection, and turning a wrap into an idea all use it.
- A selection inside one paragraph makes an inline wrap. One that spans several blocks grows to whole blocks.
- `Markdown` gets a `wrap` part in `components`, and `openWrapIds` / `onOpenWrapIdsChange`. The default part toggles on click and keyboard, and its outline follows the nesting depth.
- Elsewhere, such as on GitHub, the text stays readable with the markers visible. An export can also write plain text, with every detail or only the summaries.

## 4. Markdown editor and document

```tsx
<MarkdownDocument
  value={text} onValueChange={setText}
  mode={mode} onModeChange={setMode}          // "interact" | "edit"
  openWrapIds={ids} onOpenWrapIdsChange={setIds}
  wrapMenu={(wrap) => …}
/>

<MarkdownEditor value={text} onValueChange={setText} />
```

- **`MarkdownDocument`** is the whole document view: the mode switch, `Markdown` for Interact, `MarkdownEditor` for Edit. An app writes one tag.
- **`MarkdownEditor`** is Edit by itself: the source, the toolbar and the help. `hasToolbar={false}` leaves only the source, for editing a small card in place.
- **Engine: CodeMirror 6.** It formats the source as you type, keeps typing history, continues lists, and has regex search. All MIT; its largest package is 1.3 MB unpacked. A plain text field can't format its own text, which rules out `Textarea`.
- Wraps are never collapsed in the editor, so it needs no custom widgets: only styles.
- **The toolbar is a list of entries** with an icon, a shortcut and an action, the same shape as a menu. The app can add its own.
- It lives inside the markdown room, because it shares the wrap syntax and capabilities can't import each other. It gets its own subpath, `/markdown-editor`, as `/data-sheets` does, so `Markdown` alone never loads CodeMirror.

## 5. Working shortcuts on entries

Entries already have `label`, `icon`, `shortcut`, `disabled` and `onSelect`, but `shortcut` is only drawn: nothing listens for it. One hook closes the gap, so a command is written once and works in the menu, on the keyboard and in the help.

```tsx
const entries: Entries = [
  { label: t("command.wrap"), icon: "fold-vertical", shortcut: "Ctrl+-", onSelect: wrap, disabled: !hasSelection },
  …
];
useShortcuts(entries);
<ContextMenu items={entries} … />
```

- While typing in a field, the field's own keys (undo, clipboard, select all, and anything without Ctrl or Alt) stay with the field.
- The browser's own shortcut (zoom, find) is blocked only when an enabled entry uses those keys.
- Drawing's `historyShortcuts` moves onto this.

## 6. Find bar

`FindBar`: text, regex switch, match count, previous and next. It reports the pattern; the app says what matches. An invalid regex shows as an error in the field. Documents use the same bar, in both modes, so finding looks alike everywhere.

## 7. AI connection

Based on DigraVinci's `infrastructure/ai`, with three changes:

- **The connection knows no features.** There, `AIService` has `generateDiagram` and `analyzeCode`, so each feature repeats the request, the rate limit and the error handling. Here the base class has one job, prompt in and text out, and prompts belong to the app.
- **The key goes in a header**, not in the URL, where logs can pick it up.
- **Replies stream** and can be stopped.

```ts
abstract class AiModel { complete(request: { instructions: string; prompt: string }): AsyncIterable<string> }
class GeminiModel extends AiModel {}
```

Plus `AiKeyForm` for the settings and `AiReply`, a panel for a streaming answer. DigraVinci can later use the same capability.

## 8. Flash cards

```tsx
<ReviewSession items={cards} renderFront={…} renderBack={…} onAnswer={(card, nextState) => …} />
```

Engine: `ts-fsrs` (MIT), a spaced repetition scheduler. The app stores each card's state in its own table.

## Rules to check at each step

- `whiteboard`, `markdown`, `ai` and `review` never import each other. The app joins them.
- Every new text is a key in `en`, `uk` and `de`.
- Every addition gets a lab page.
