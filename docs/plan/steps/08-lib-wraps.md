# Step 08 — Wraps in Markdown

**Repo:** `c7one-dev` · **Stage:** v2 · **Depends on:** nothing · **Lab id:** `markdown` (extended)

## Goal

`Markdown` understands wraps: text with a summary that shows one or the other.

## Read first

- `01-system.md` §3 "In text", and `02-library.md` §3.
- `src/capabilities/markdown/`: `Markdown.tsx`, `types.ts`, `elementMap.tsx`.
- The custom extension part of `marked`'s documentation, for the installed version.
- The look to aim for: `C:\Users\1levk\Downloads\Free-Solo Field Anatomy.html`, section "The code, layer by layer".

## Decisions made

```md
A :wrap[tree with at most two children]{#k3 summary="binary tree"} is …

:::wrap{#k7 summary="Why AVL trees stay balanced"}
Paragraphs, lists, tables, other wraps.
:::
```

- A summary is plain text. `"` and `\` in it are escaped with `\`.
- In an inline wrap, brackets in the detail must be balanced or escaped; code spans are skipped.
- Block wraps nest by counting openings and closings. They stand at the top level or inside another block wrap, not inside a list or a quote.
- Text that looks like a wrap inside code is code.
- A broken wrap shows as ordinary text. Nothing is ever hidden.

## Contract (seam: show the owner first)

```ts
interface WrapRange {
  id: string;
  summary: string;
  from: number; to: number;
  detailFrom: number; detailTo: number;
  depth: number;
}

wrapRangesOf(text: string): WrapRange[]
wrapSelection(text: string, from: number, to: number, summary: string): { text: string; id: string }
unwrap(text: string, id: string): string
detailTextOf(text: string): string          // no markers, details kept
summaryTextOf(text: string): string         // no markers, summaries kept
```

```tsx
<Markdown openWrapIds={ids} onOpenWrapIdsChange={setIds} wrapMenu={(wrap: WrapRange) => Entries}>
```

- Without `openWrapIds`, `Markdown` keeps the state itself, with every wrap closed at first.
- `components.wrap` replaces the look.

## Behaviour

1. `marked` extensions decide what is a wrap; `wrapRangesOf` returns exactly those, with positions in the source. The two must never disagree, so test them against each other.
2. `wrapSelection`:
   - drops spaces at both ends of the selection;
   - within one paragraph makes an inline wrap; otherwise it grows to whole top-level blocks and makes a block wrap;
   - grows to include any wrap, link, bold or code it would cut through;
   - gives an id that isn't used in the text.
3. A click, Enter or Space toggles a wrap. Only the innermost one under the pointer reacts. Links inside still work.
4. Selecting text by dragging doesn't toggle.
5. The outline shows the depth: solid, then dashed, then a line on the left, and again from the start. Colours come from the tokens. Hovering highlights the innermost wrap.
6. Opening and closing animates with `--transition-speed`, and not at all at 0.
7. For a screen reader, a wrap is a button with `aria-expanded`, named by its summary.
8. Two wraps with one id (after copying text) open together. That's acceptable; new ids are the editor's job (09).

## Tests

- **Unit:** inline, block, nested in both, inside code, broken (each part missing), quotes in the summary, Windows line endings, Cyrillic and emoji.
- `wrapSelection`, then `unwrap`, returns the original text.
- `detailTextOf` returns the original text after any number of wraps. The AI check in v3 relies on this.
- A selection that cuts through a wrap, a bold word, a link; one across two list items.
- **Browser:** toggle outer and inner in both orders; keyboard toggling; a link in an open wrap.

## Lab page

A page of the `markdown` test with three levels of wraps, and "open all" and "close all".

## Out of scope

Editing (09).
