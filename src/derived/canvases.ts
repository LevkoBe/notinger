import { pathToRow } from "@levkobe/c7one-dev/data";
import type { Note } from "../data/data";

export function notesOn(canvasId: string | undefined, notes: readonly Note[]): Note[] {
  return notes.filter(({ parentId }) => parentId === canvasId);
}

export function noteByIdOf(notes: readonly Note[]): ReadonlyMap<string, Note> {
  return new Map(notes.map((note) => [note.id, note]));
}

export function breadcrumbOf(notes: readonly Note[], id: string | undefined): Note[] {
  return id === undefined ? [] : pathToRow(noteByIdOf(notes), "parentId", id);
}
