import type { Link, Note } from "../data/data";
import { inReadingOrder, notesOn } from "./canvases";
import { contentIdsOf } from "./contents";
import { withRedirectedLinks } from "./textLinks";

export interface Clipping {
  notes: readonly Note[];
  links: readonly Link[];
}

export interface CopiedClipping extends Clipping {
  markdown: string;
}

const deepestHeading = 6;

export function withNewIds({ notes, links }: Clipping): Clipping {
  const newIdById = new Map(notes.map(({ id }) => [id, crypto.randomUUID() as string]));
  return {
    notes: notes.map((note) => ({
      ...note,
      id: newIdById.get(note.id)!,
      parentId: newIdById.get(note.parentId ?? ""),
      text: withRedirectedLinks(note.text, newIdById),
    })),
    links: links.flatMap((link) => {
      const fromId = newIdById.get(link.fromId);
      const toId = newIdById.get(link.toId);
      return fromId && toId ? [{ ...link, id: crypto.randomUUID(), fromId, toId }] : [];
    }),
  };
}

export function markdownOf(ids: readonly string[], notes: readonly Note[]): string {
  const blocksOf = (siblings: readonly Note[], headingLevel: number): string[] =>
    inReadingOrder(siblings).flatMap((note) => {
      if (note.kind === "note") return note.text;
      const heading = `${"#".repeat(Math.min(headingLevel, deepestHeading))} ${note.text || "…"}`;
      return [heading, ...blocksOf(notesOn(note.id, notes), headingLevel + 1)];
    });
  return blocksOf(notes.filter(({ id }) => ids.includes(id)), 1).join("\n\n");
}

export function clippingOf(ids: readonly string[], notes: readonly Note[], links: readonly Link[]): CopiedClipping {
  const contentIds = contentIdsOf(ids, notes);
  return {
    markdown: markdownOf(ids, notes),
    notes: notes.filter(({ id }) => contentIds.has(id)),
    links: links.filter(({ fromId, toId }) => contentIds.has(fromId) && contentIds.has(toId)),
  };
}
