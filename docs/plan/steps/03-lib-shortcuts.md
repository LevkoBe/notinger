# Step 03 — Working shortcuts

**Repo:** `c7one-dev` · **Stage:** v1 · **Depends on:** nothing · **Lab id:** `shortcuts`

## Goal

An entry's `shortcut` is drawn next to its label, but pressing it does nothing. After this step, one list of entries is the menu, the keyboard and the shortcut help.

## Read first

- `02-library.md` §5.
- `src/components/4-lists/entryList/types.ts` (`ItemEntry` has `shortcut`, `disabled` and `onSelect`) and `EntryTree`.
- `src/components/1-elements/text/Kbd/keyNames.ts`: `Shortcut`, `splitShortcut`, `keyboardEventMatchOf`.
- `src/utils/interactiveElements.ts` and `src/capabilities/drawing/historyShortcuts.ts`.

## Decisions made

- No new "command" type. An entry already is one.
- Shortcuts are matched by physical key first, so they work with the Ukrainian layout.

## Contract (seam: show the owner first)

```ts
useShortcuts(entries: Entries): void
```

Groups are searched too, so the same grouped list can go to the menu.

## Behaviour

1. A key press runs the `onSelect` of the first enabled entry with that shortcut, and blocks the browser's own action. If no enabled entry matches, the browser keeps the key.
2. Modifiers match exactly: `Ctrl+Z` doesn't run on Ctrl + Shift + Z. On a Mac, Cmd counts as Ctrl.
3. **Plus and minus:** the `=` key and the numpad `+` both count as "+"; the `-` key and the numpad `-` count as "−". So `Ctrl++` runs on Ctrl + =, and `Ctrl+Shift++` on Ctrl + Shift + =.
4. **While typing** in an editable element, these stay with it: undo, redo, select all, and every shortcut without Ctrl or Alt. Ctrl + F still works.
5. Ctrl + C, X and V are never handled. Copying and pasting run on the browser's clipboard events (`useSelectionCommands`, `Board`); an entry may still show the shortcut.
6. A key press something else already handled (`defaultPrevented`) is ignored. That's how an editor inside the page keeps its own keys.
7. An open `Modal` or menu pauses the shortcuts behind it.
8. Holding a key repeats only undo, redo and zoom-like entries if the owner wants that; the default is no repeat. **Ask at the seam review.**

## Files

- `src/components/4-lists/menus/useShortcuts.ts` and its doors.
- `DrawingPad` and `DrawingToolbar` move onto it; `historyShortcuts.ts` keeps only what isn't about keys, or goes. Drawing currently reacts only when the pad has focus: keep that, or two pads would undo together. If it needs a scope, add it to the contract.

## Tests (browser)

- A matching key runs the entry once; a disabled one runs nothing and leaves the browser's action.
- `Ctrl+Z` against `Ctrl+Shift+Z`, both ways.
- `Ctrl++` through `=` and through the numpad, with and without Shift.
- The Ukrainian layout: `code: "KeyZ"`, `key: "я"`.
- In a text field: Ctrl + Z stays with the field, Ctrl + F runs.
- With a modal open, nothing behind it runs.
- Drawing's existing undo tests still pass.

## Lab page `shortcuts`

One grouped list shown as a context menu and as an `EntryList`, a text field, and a log of what ran.

## Out of scope

Letting the user change shortcuts.
