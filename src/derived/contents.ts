import { subtreeIdsOf } from "@levkobe/c7one-dev/data";
import type { Note } from "../data/data";

export function contentIdsOf(ids: readonly string[], notes: readonly Note[]): Set<string> {
  return subtreeIdsOf(notes, "parentId", ...ids);
}
