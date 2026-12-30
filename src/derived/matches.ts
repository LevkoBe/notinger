import { rowsInTreeOrder } from "@levkobe/c7one-dev/data";
import type { Note } from "../data/data";
import { inReadingOrder, noteByIdOf, pathBetween } from "./canvases";
import { contentsOf } from "./contents";

export interface Match {
  note: Note;
  path: Note[];
}

export function hasNonEmptyMatch(text: string, pattern: RegExp): boolean {
  for (const [matchedText] of text.matchAll(pattern)) {
    if (matchedText !== "") return true;
  }
  return false;
}

function notesInside(canvasId: string | undefined, notes: readonly Note[]): readonly Note[] {
  if (canvasId === undefined) return notes;
  return contentsOf([canvasId], notes).filter(({ id }) => id !== canvasId);
}

interface SearchedNotebook {
  notes: readonly Note[];
  recordTextByDatabase: ReadonlyMap<string, string>;
}

export function matchesIn(
  canvasId: string | undefined,
  { notes, recordTextByDatabase }: SearchedNotebook,
  pattern: RegExp,
): Match[] {
  const noteById = noteByIdOf(notes);
  return rowsInTreeOrder(inReadingOrder(notesInside(canvasId, notes)), "parentId")
    .filter(({ row }) => hasNonEmptyMatch(`${row.text}\n${recordTextByDatabase.get(row.id) ?? ""}`, pattern))
    .map(({ row }) => ({ note: row, path: pathBetween(canvasId, row, noteById) }));
}
