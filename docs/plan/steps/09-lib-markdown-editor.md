# Step 09 — Markdown editor and document

**Repo:** `c7one-dev` · **Stage:** v2 · **Depends on:** 03, 08 · **Lab id:** `markdown-editor`

## Goal

Writing markdown that feels good to someone who knows it and to someone who doesn't, and one component that is either Edit or Interact.

## Read first

- `01-system.md` §4 and §7, `02-library.md` §4.
- CodeMirror 6's documentation: decorations, commands, history, search, `lang-markdown`.
- `src/capabilities/code/syntaxColors.ts` and `useC7OneMonacoProps.ts`, for how the library already colours an outside editor. `markdown` can't import `code`; if both need the colours, they move to a common place.
- `src/capabilities/data/sheets/`, for a room inside a capability with its own subpath.

## Decisions made

- Engine: CodeMirror 6 (`state`, `view`, `commands`, `language`, `lang-markdown`, `search`). Regular dependencies.
- Room: `capabilities/markdown/editor/`. Subpath: `/markdown-editor`. `/markdown` and the root must not load CodeMirror; check the built files.
- The source is always complete and visible: signs are dimmed, never hidden, and wraps are never collapsed.

## Contract (seam: show the owner first)

```tsx
<MarkdownEditor
  value={text}
  onValueChange={setText}
  hasToolbar
  toolbarEntries={(standard: Entries) => Entries}
  searchPattern={pattern}
  autoFocus
/>

<MarkdownDocument
  value={text}
  onValueChange={setText}
  mode="interact" | "edit"
  onModeChange={setMode}
  openWrapIds={ids}
  onOpenWrapIdsChange={setIds}
  wrapMenu={(wrap) => Entries}
  components={…}
  searchPattern={pattern}
  currentMatchIndex={index}
  onMatchCountChange={setCount}
/>
```

## Behaviour: the source

1. Headings are larger by level; bold, italic, strikethrough and code look like themselves; links, quotes and lists are coloured; signs are dimmed. Fonts and colours come from the tokens and change with the theme at once.
2. Wrap markers are dimmed, and the wrap's text has the same outline by depth as in reading. The positions come from `wrapRangesOf`.
3. Lines wrap at the reading width of `Markdown`, so switching modes doesn't jump sideways.
4. Enter continues a list, a checklist or a quote; on an empty item it ends it. Tab and Shift + Tab indent list items. **Outside a list, Tab moves the focus**, so the keyboard is never trapped.
5. Pasting a web address over selected text makes a link.
6. Pasting text whose wrap ids are already in use gives the pasted ones new ids.

## Behaviour: the toolbar

7. The buttons are entries: heading (a menu with levels 1–3 and "plain text"), bold, italic, list, numbered list, checklist, quote, code, link, table, wrap, help. Each shows its name and shortcut on hover.
8. A button acts on the selection, or on the word or line at the cursor. Pressed again, it removes the formatting. It looks pressed when the cursor stands in that formatting.
9. Table inserts two columns and two rows, with the first cell selected.
10. **Wrap** calls `wrapSelection`, then puts the cursor in the empty summary, ready to type. Enter there jumps behind the wrap. Without a selection the button is disabled. With the cursor in a wrap, the menu also has "Unwrap".
11. Clicking a button keeps the selection and the focus in the text.
12. On a narrow screen the toolbar scrolls sideways.

## Behaviour: help

13. A modal with a table: what you type, and what it becomes, rendered by `Markdown` itself. Headings, bold and italic, lists, checklists, links, images, quotes, code, tables, callouts, wraps. Below it, the shortcuts, from the same entries as the toolbar.
14. Its texts are in every locale.

## Behaviour: the document

15. The switch is a `SegmentedControl` at the top, with Ctrl + E. In Edit, Escape goes back to Interact, unless it has just closed the search or a menu.
16. Switching keeps the place: the block at the top of the screen stays there.
17. Interact never calls `onValueChange`.
18. **Search:** Edit uses CodeMirror's search. Interact highlights with the browser's CSS Custom Highlight API, and opens the wraps around the current match. Both scroll to it.

## Tests (browser)

- Each toolbar button on a selection, then again: the text is back as it was.
- Bold over a part that is already bold.
- Wrap, type a summary, switch to Interact: the summary shows; a click shows the detail.
- Undo and redo after typing, after a button, and after both.
- Switching modes in both directions keeps text and place.
- Tab outside a list leaves the editor.
- A theme change recolours the open editor.
- A match inside a closed wrap opens it.
- 100 KB of text: typing has no visible delay.

## Lab page `markdown-editor`

`MarkdownDocument` with a long sample next to its raw text, and a small `MarkdownEditor` without the toolbar.

## Out of scope

Formatting while hiding the signs, image upload, spell checking.
