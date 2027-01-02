import type { DatabaseRecord, Note, NotebookTables } from "../data/data";
import { inReadingOrder, notesOn } from "./canvases";
import { contentIdsOf } from "./contents";
import { columnsOf, htmlTableOf, labelByRecordIdOf, markdownTableOf, recordsOf, referencedRecordsOf } from "./databases";
import { withRedirectedLinks } from "./textLinks";
import { withRedirectedColumns } from "./views";

export type Clipping = Omit<NotebookTables, "notebook">;

export interface CopiedClipping extends Clipping {
  markdown: string;
  html?: string;
}

const deepestHeading = 6;

function newIdByIdOf(rows: readonly { id: string }[]): Map<string, string> {
  return new Map(rows.map(({ id }) => [id, crypto.randomUUID()]));
}

export function withNewIds({ notes, links, columns, records, views }: Clipping): Clipping {
  const newIdById = newIdByIdOf(notes);
  const newColumnIdById = newIdByIdOf(columns);
  const newRecordIdById = newIdByIdOf(records);
  const referenceColumnIds = new Set(columns.flatMap(({ id, kind }) => (kind === "reference" ? [id] : [])));
  const withNewCellIds = (valueByColumnId: DatabaseRecord["valueByColumnId"]) =>
    Object.fromEntries(
      Object.entries(valueByColumnId).flatMap(([columnId, value]) => {
        const newColumnId = newColumnIdById.get(columnId);
        const newReferencedId = referenceColumnIds.has(columnId) ? newRecordIdById.get(String(value)) : undefined;
        return newColumnId ? [[newColumnId, newReferencedId ?? value]] : [];
      }),
    );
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
      if (!databaseId) return [];
      const referencedDatabaseId = newIdById.get(column.referencedDatabaseId ?? "") ?? column.referencedDatabaseId;
      return [{ ...column, id: newColumnIdById.get(column.id)!, databaseId, referencedDatabaseId }];
    }),
    records: records.flatMap(({ id, databaseId: oldDatabaseId, valueByColumnId, position }) => {
      const databaseId = newIdById.get(oldDatabaseId);
      if (!databaseId) return [];
      return [{ id: newRecordIdById.get(id)!, databaseId, valueByColumnId: withNewCellIds(valueByColumnId), position }];
    }),
    views: views.flatMap((view) => {
      const databaseId = newIdById.get(view.databaseId);
      if (!databaseId) return [];
      const arrangement = withRedirectedColumns(view.arrangement, newColumnIdById);
      const groupColumnId = newColumnIdById.get(view.groupColumnId ?? "");
      return [{ ...view, id: crypto.randomUUID(), databaseId, arrangement, groupColumnId }];
    }),
  };
}

type MarkdownTables = Pick<NotebookTables, "notes" | "columns" | "records">;

export function markdownOf(ids: readonly string[], { notes, columns, records }: MarkdownTables, locale: string): string {
  const context = { labelByRecordId: labelByRecordIdOf(referencedRecordsOf(columns, { columns, records })), locale };
  const blocksOf = (siblings: readonly Note[], headingLevel: number): string[] =>
    inReadingOrder(siblings).flatMap((note) => {
      if (note.kind === "note") return note.text;
      const heading = `${"#".repeat(Math.min(headingLevel, deepestHeading))} ${note.text || "…"}`;
      if (note.kind === "database") {
        return [heading, markdownTableOf(columnsOf(note.id, columns), recordsOf(note.id, records), context)];
      }
      return [heading, ...blocksOf(notesOn(note.id, notes), headingLevel + 1)];
    });
  return blocksOf(notes.filter(({ id }) => ids.includes(id)), 1).join("\n\n");
}

function htmlOfDatabases(ids: readonly string[], { notes, columns, records }: MarkdownTables, locale: string): string | undefined {
  const copiedNotes = inReadingOrder(notes.filter(({ id }) => ids.includes(id)));
  if (copiedNotes.length === 0 || copiedNotes.some(({ kind }) => kind !== "database")) return undefined;
  const context = { labelByRecordId: labelByRecordIdOf(referencedRecordsOf(columns, { columns, records })), locale };
  return copiedNotes.map(({ id }) => htmlTableOf(columnsOf(id, columns), recordsOf(id, records), context)).join("<br>");
}

export function clippingOf(ids: readonly string[], { notes, links, columns, records, views }: Clipping): Clipping {
  const contentIds = contentIdsOf(ids, notes);
  return {
    notes: notes.filter(({ id }) => contentIds.has(id)),
    links: links.filter(({ fromId, toId }) => contentIds.has(fromId) && contentIds.has(toId)),
    columns: columns.filter(({ databaseId }) => contentIds.has(databaseId)),
    records: records.filter(({ databaseId }) => contentIds.has(databaseId)),
    views: views.filter(({ databaseId }) => contentIds.has(databaseId)),
  };
}

export function copiedClippingOf(ids: readonly string[], tables: Clipping, locale: string): CopiedClipping {
  return {
    ...clippingOf(ids, tables),
    markdown: markdownOf(ids, tables, locale),
    html: htmlOfDatabases(ids, tables, locale),
  };
}
