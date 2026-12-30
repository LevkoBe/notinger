import type { Note, NotebookTables } from "../data/data";
import { inReadingOrder, notesOn } from "./canvases";
import { contentIdsOf } from "./contents";
import { columnsOf, markdownTableOf } from "./databases";
import { withRedirectedLinks } from "./textLinks";

export type Clipping = NotebookTables;

export interface CopiedClipping extends Clipping {
  markdown: string;
}

const deepestHeading = 6;

function newIdByIdOf(rows: readonly { id: string }[]): Map<string, string> {
  return new Map(rows.map(({ id }) => [id, crypto.randomUUID()]));
}

function withNewKeys(valueById: Readonly<Record<string, unknown>>, newIdById: ReadonlyMap<string, string>) {
  return Object.fromEntries(
    Object.entries(valueById).flatMap(([id, value]) => (newIdById.has(id) ? [[newIdById.get(id)!, value]] : [])),
  );
}

export function withNewIds({ notes, links, columns, records }: Clipping): Clipping {
  const newIdById = newIdByIdOf(notes);
  const newColumnIdById = newIdByIdOf(columns);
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
    columns: columns.flatMap((column) => {
      const databaseId = newIdById.get(column.databaseId);
      return databaseId ? [{ ...column, id: newColumnIdById.get(column.id)!, databaseId }] : [];
    }),
    records: records.flatMap(({ databaseId: oldDatabaseId, valueByColumnId }) => {
      const databaseId = newIdById.get(oldDatabaseId);
      if (!databaseId) return [];
      return [{ id: crypto.randomUUID(), databaseId, valueByColumnId: withNewKeys(valueByColumnId, newColumnIdById) }];
    }),
  };
}

type MarkdownTables = Pick<NotebookTables, "notes" | "columns" | "records">;

export function markdownOf(ids: readonly string[], { notes, columns, records }: MarkdownTables): string {
  const blocksOf = (siblings: readonly Note[], headingLevel: number): string[] =>
    inReadingOrder(siblings).flatMap((note) => {
      if (note.kind === "note") return note.text;
      const heading = `${"#".repeat(Math.min(headingLevel, deepestHeading))} ${note.text || "…"}`;
      if (note.kind === "database") {
        const ownRecords = records.filter(({ databaseId }) => databaseId === note.id);
        return [heading, markdownTableOf(columnsOf(note.id, columns), ownRecords)];
      }
      return [heading, ...blocksOf(notesOn(note.id, notes), headingLevel + 1)];
    });
  return blocksOf(notes.filter(({ id }) => ids.includes(id)), 1).join("\n\n");
}

export function clippingOf(ids: readonly string[], tables: NotebookTables): CopiedClipping {
  const { notes, links, columns, records } = tables;
  const contentIds = contentIdsOf(ids, notes);
  return {
    markdown: markdownOf(ids, tables),
    notes: notes.filter(({ id }) => contentIds.has(id)),
    links: links.filter(({ fromId, toId }) => contentIds.has(fromId) && contentIds.has(toId)),
    columns: columns.filter(({ databaseId }) => contentIds.has(databaseId)),
    records: records.filter(({ databaseId }) => contentIds.has(databaseId)),
  };
}
