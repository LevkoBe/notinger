# Step 04 — Whiteboard

**Repo:** `c7one-dev` · **Stage:** v1 · **Depends on:** 03 · **Lab id:** `whiteboard`

## Goal

An endless surface: items anywhere, links between them, pan, zoom, selection, and a whiteboard inside an item.

## Read first

- `02-library.md` §2 and `01-system.md` §2, §3.
- React Flow's current documentation. Check every prop there instead of relying on memory.
- `src/capabilities/dnd/`: `NoteCanvas.tsx`, and `Board`'s `cardMenu`, `onCopy` and `onPaste` in `types.ts`, whose shape this follows.
- `src/components/4-lists/selection/`.

## First: prove the peek

Before the contract, build a throwaway lab page with one React Flow inside an item of another. Check, with the outer one zoomed to 50% and to 200%:

- dragging an inner item follows the pointer and doesn't move the outer one;
- the wheel zooms only the canvas under the pointer;
- inner links attach to the right spots.

**Fallback:** draw the open frame above the whiteboard, outside its zoom, at normal size and attached to the tag's position. Use it if any check fails and has no clean fix. Show the owner the result either way.

## Decisions made

- Engine: `@xyflow/react`, a regular dependency. Where: `capabilities/whiteboard/`, subpath `/whiteboard`.
- It changes nothing by itself: callbacks report, and new `items` flow back in, as with `Board`.
- **Ask first:** it replaces `NoteCanvas`. The `note-canvas` lab page also shows dragging a note onto a `Board`, which React Flow can't do through dnd-kit. If the owner wants to keep that, `NoteCanvas` stays.

## Contract (seam: show the owner first)

```tsx
interface WhiteboardItem { id: string; x: number; y: number; width?: number }
interface WhiteboardLink { id: string; from: string; to: string; label?: string; count?: number }

<Whiteboard
  items={items}
  links={links}
  renderItem={(item) => ReactNode}
  itemMenu={(item) => Entries}
  linkMenu={(link) => Entries}
  onCreate={(at) => void}
  onOpen={(item) => void}
  onMove={(moves: { id: string; x: number; y: number }[]) => void}
  onResize={(item, width) => void}
  onLink={(fromId, toId) => void}
  onCopy={(ids) => string}
  onCut={(ids) => string}
  onPaste={(text, at) => void}
  selectedIds={ids}
  onSelectedIdsChange={setIds}
  viewRef={view}
/>

interface WhiteboardView { zoomIn(): void; zoomOut(): void; fit(): void; reveal(id: string): void; centre(): Point }
```

`selectedIds` holds items and links alike, so Delete can act on both.

## Behaviour

1. Double-click on empty space calls `onCreate` with the canvas position. Double-click on an item calls `onOpen`.
2. Dragging an item moves the whole selection and reports once, on drop. Arrow keys move it too.
3. Dragging over empty space selects; Shift or Ctrl + click adds and removes. Space + drag, the middle button, or two fingers pan. Ctrl + wheel zooms at the pointer.
4. Dragging from an item's handle to another item calls `onLink`. Handles show on hover and selection.
5. Links go to the nearest side of each item, show their label, and show `count` when it's above 1.
6. An item's own buttons, links and fields work normally. Dragging starts anywhere else on it.
7. Selected items use the library's selection look (`selectedItemClassName`). Colours, fonts and corners come from the tokens; React Flow's own look isn't visible anywhere.
8. Only visible items are rendered. 500 items stay smooth.
9. On a phone, one finger pans and two zoom. A long press opens the menu.
10. The first time it's shown, everything fits in view. It remembers its position while mounted.

## Files

`src/capabilities/whiteboard/` with `whiteboard.ts` (door), `types.ts`, `Whiteboard.tsx`, and one file each for the item, the link and the view. Plus `src/entries/whiteboard.ts`.

## Tests (browser)

- Create, move one, move several, resize and link report the right values at zoom 1 and at zoom 0.5.
- Rectangle selection, then Shift + click to remove one.
- Copy and paste go through the clipboard events; typing in a field inside an item doesn't trigger them.
- `reveal` brings an item outside the view into it.
- The three peek checks from above.
- Switching theme changes an item, a link and the background.

## Lab page `whiteboard`

Thirty items with links, one item holding another whiteboard, and a button that adds 500.

## Out of scope

Freehand drawing, minimap, snapping, automatic layout.
