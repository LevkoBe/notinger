import { rowsInTreeOrder } from "@levkobe/c7one-dev/data";
import type { Note } from "../data/data";
import { inReadingOrder, noteByIdOf, pathBetween } from "./canvases";
import { contentIdsOf } from "./contents";

export interface Match {
  note: Note;
  path: Note[];
}

function hasNonEmptyMatch(text: string, pattern: RegExp): boolean {
  for (const [matchedText] of text.matchAll(pattern)) {
    if (matchedText !== "") return true;
  }
  return false;
}

function notesInside(canvasId: string | undefined, notes: readonly Note[]): readonly Note[] {
  if (canvasId === undefined) return notes;
  const contentIds = contentIdsOf([canvasId], notes);
  return notes.filter(({ id }) => id !== canvasId && contentIds.has(id));
}

export function matchesIn(canvasId: string | undefined, notes: readonly Note[], pattern: RegExp): Match[] {
  const noteById = noteByIdOf(notes);
  return rowsInTreeOrder(inReadingOrder(notesInside(canvasId, notes)), "parentId")
    .filter(({ row }) => hasNonEmptyMatch(row.text, pattern))
    .map(({ row }) => ({ note: row, path: pathBetween(canvasId, row, noteById) }));
}
