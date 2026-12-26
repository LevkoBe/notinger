import type { Link, Note } from "../data/data";
import { notesOn } from "./canvases";
import { contentIdsOf } from "./contents";

export interface Clipping {
  markdown: string;
  notes: Note[];
  links: Link[];
}

const deepestHeading = 6;

function inReadingOrder(notes: readonly Note[]): Note[] {
  return [...notes].sort((note, otherNote) => note.y - otherNote.y || note.x - otherNote.x);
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

export function clippingOf(ids: readonly string[], notes: readonly Note[], links: readonly Link[]): Clipping {
  const contentIds = contentIdsOf(ids, notes);
  return {
    markdown: markdownOf(ids, notes),
    notes: notes.filter(({ id }) => contentIds.has(id)),
    links: links.filter(({ fromId, toId }) => contentIds.has(fromId) && contentIds.has(toId)),
  };
}
