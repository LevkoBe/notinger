# Step 07 — Find

**Repos:** `c7one-dev`, then `notinger` · **Stage:** v1 · **Depends on:** 06 · **Lab id:** `find-bar`

## Goal

Ctrl + F finds text on this canvas and everything inside it, with an optional regex.

## Read first

`01-system.md` §8 and `02-library.md` §6.

## Library: `FindBar`

```tsx
<FindBar
  matchCount={12}
  currentIndex={3}
  onCurrentIndexChange={setIndex}
  onPatternChange={(pattern: RegExp | null) => …}
  onClose={close}
/>
```

- Case 2: fixed anatomy. Lives in `components/5-widgets`.
- It owns the text and the regex switch, and reports one finished `RegExp` with the `giu` flags. Without the switch, special characters are taken literally.
- An invalid regex shows an error in the field and reports `null`. So does an empty field.
- Enter and Shift + Enter go to the next and previous match, around the ends. Escape closes. Opening it again selects the old text.
- "4 of 12" and "No matches" are library texts in every locale.

**Tests (browser):** `a.b` with and without the switch; an invalid regex; next from the last match goes to the first; Cyrillic text ignoring case.

## App

1. `matchesIn(canvasId, notes, pattern)` in `derived/`: the notes that match, on this canvas and inside its ideas, in reading order, each with its path. A pattern that matches the empty string (`a*`) must not loop or match everything.
2. Going to a match on this canvas selects it and calls `reveal`. A match deeper down opens the peeks on the way there.
3. While the bar is open, a list under it shows every match: its first line and its path ("Graphs › Trees › AVL"). Clicking one goes there.
4. Closing the bar keeps the current match selected, and leaves open what was opened on the way.

**Tests:** a match two ideas deep opens both; editing a note while the bar is open updates the matches.

## Out of scope

Replacing text. Finding inside a document (10).
