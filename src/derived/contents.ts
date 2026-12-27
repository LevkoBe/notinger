import { subtreeIdsOf } from "@levkobe/c7one-dev/data";
import type { Note } from "../data/data";

export function contentIdsOf(ids: readonly string[], notes: readonly Note[]): Set<string> {
  return subtreeIdsOf(notes, "parentId", ...ids);
}

export function contentsOf(ids: readonly string[], notes: readonly Note[]): Note[] {
  const contentIds = contentIdsOf(ids, notes);
  return notes.filter(({ id }) => contentIds.has(id));
}
