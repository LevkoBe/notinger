import { pathToRow } from "@levkobe/c7one-dev/data";
import type { WhiteboardLink } from "@levkobe/c7one-dev/whiteboard";
import type { Link, Note } from "../data/data";
import { noteByIdOf } from "./canvases";

export interface VisibleLink extends WhiteboardLink {
  linkIds: string[];
}

export function visibleLinksOn(
  canvasId: string | undefined,
  notes: readonly Note[],
  links: readonly Link[],
): VisibleLink[] {
  const noteById = noteByIdOf(notes);
  const idShownFor = (id: string) =>
    pathToRow(noteById, "parentId", id).find(({ parentId }) => parentId === canvasId)?.id;

  const visibleLinkByEnds = new Map<string, VisibleLink>();
  for (const { id, fromId, toId, label } of links) {
    const from = idShownFor(fromId);
    const to = idShownFor(toId);
    if (!from || !to || from === to) continue;
    const ends = [from, to].sort().join(" ");
    const merged = visibleLinkByEnds.get(ends);
    if (!merged) {
      visibleLinkByEnds.set(ends, { id, from, to, label, linkIds: [id] });
      continue;
    }
    merged.linkIds.push(id);
    merged.count = merged.linkIds.length;
    merged.label = undefined;
  }
  return [...visibleLinkByEnds.values()];
}
