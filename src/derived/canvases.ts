import { pathToRow } from "@levkobe/c7one-dev/data";
import type { Note } from "../data/data";

export function notesOn(canvasId: string | undefined, notes: readonly Note[]): Note[] {
  return notes.filter(({ parentId }) => parentId === canvasId);
}

export function canvasIdShowing(openNote: Note | undefined): string | undefined {
  return openNote?.kind === "note" ? openNote.parentId : openNote?.id;
}

export function noteByIdOf(notes: readonly Note[]): ReadonlyMap<string, Note> {
  return new Map(notes.map((note) => [note.id, note]));
}

export function breadcrumbOf(notes: readonly Note[], id: string | undefined): Note[] {
  return id === undefined ? [] : pathToRow(noteByIdOf(notes), "parentId", id);
}

export function inReadingOrder(notes: readonly Note[]): Note[] {
  return [...notes].sort((note, otherNote) => note.y - otherNote.y || note.x - otherNote.x);
}

export function pathBelow(canvasId: string | undefined, path: readonly Note[]): Note[] {
  return path.slice(path.findIndex(({ id }) => id === canvasId) + 1);
}

export function pathBetween(canvasId: string | undefined, { id }: Note, noteById: ReadonlyMap<string, Note>): Note[] {
  return pathBelow(canvasId, pathToRow(noteById, "parentId", id)).slice(0, -1);
}
