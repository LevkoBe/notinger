import { rememberedPerObject } from "@levkobe/c7one-dev";
import { field, type EditableColumn, type ReferencedRow, type Row } from "@levkobe/c7one-dev/data";
import type { Column, DatabaseRecord, NotebookTables } from "../data/data";
import type { ColumnKind } from "../data/schema";
import { inPositionOrder } from "./positions";

const fieldByColumnKind = {
  text: () => field.text(),
  number: () => field.number(),
  boolean: () => field.boolean(),
  choice: ({ choices = [] }: Column) => field.choice(choices),
  date: () => field.date(),
  reference: ({ referencedDatabaseId = "" }: Column) => field.ref(referencedDatabaseId),
} satisfies Record<ColumnKind, (column: Column) => EditableColumn["field"]>;

export function columnsOf(databaseId: string, columns: readonly Column[]): Column[] {
  return inPositionOrder(columns.filter((column) => column.databaseId === databaseId));
}

export function recordsOf(databaseId: string, records: readonly DatabaseRecord[]): DatabaseRecord[] {
  return inPositionOrder(records.filter((record) => record.databaseId === databaseId));
}

export function labelColumnOf(databaseId: string, columns: readonly Column[]): Column | undefined {
  return columnsOf(databaseId, columns).find(({ kind }) => kind === "text");
}

export interface ReferencedRecord extends ReferencedRow {
  databaseId: string;
}

export function referencedRecordsOf(
  referringColumns: readonly Column[],
  { columns, records }: Pick<NotebookTables, "columns" | "records">,
): ReferencedRecord[] {
  const labelColumnIdByDatabase = new Map(
    referringColumns.flatMap(({ referencedDatabaseId: id }) => (id ? [[id, labelColumnOf(id, columns)?.id ?? ""]] : [])),
  );
  return [...labelColumnIdByDatabase].flatMap(([databaseId, labelColumnId]) =>
    recordsOf(databaseId, records).map(({ id, valueByColumnId }) => ({
      id,
      databaseId,
      label: textOf(valueByColumnId[labelColumnId]),
    })),
  );
}

export type LabelByRecordId = ReadonlyMap<string, string>;

export function labelByRecordIdOf(referencedRecords: readonly ReferencedRecord[]): LabelByRecordId {
  return new Map(referencedRecords.map(({ id, label }) => [id, label]));
}

export function editableColumnOf(column: Column): EditableColumn {
  return { id: column.id, label: column.name, field: fieldByColumnKind[column.kind](column) };
}

export const editableRowOf = rememberedPerObject(
  ({ id, valueByColumnId }: DatabaseRecord): Row => ({ ...valueByColumnId, id }),
);

function textOf(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function cellText({ id, kind }: Column, { valueByColumnId }: DatabaseRecord, labelByRecordId: LabelByRecordId): string {
  const text = textOf(valueByColumnId[id]);
  return kind === "reference" ? (labelByRecordId.get(text) ?? "") : text;
}

export function recordText(record: DatabaseRecord, columns: readonly Column[], labelByRecordId: LabelByRecordId): string {
  return columns
    .map((column) => cellText(column, record, labelByRecordId))
    .filter(Boolean)
    .join("\n");
}

export function recordTextByDatabaseOf(
  columns: readonly Column[],
  records: readonly DatabaseRecord[],
): ReadonlyMap<string, string> {
  const databaseIds = [...new Set(columns.map(({ databaseId }) => databaseId))];
  const columnsByDatabase = new Map(databaseIds.map((databaseId) => [databaseId, columnsOf(databaseId, columns)]));
  const labelByRecordId = labelByRecordIdOf(referencedRecordsOf(columns, { columns, records }));
  const textByDatabase = new Map<string, string>();
  for (const record of records) {
    const textBefore = textByDatabase.get(record.databaseId) ?? "";
    const text = recordText(record, columnsByDatabase.get(record.databaseId) ?? [], labelByRecordId);
    textByDatabase.set(record.databaseId, `${textBefore}\n${text}`);
  }
  return textByDatabase;
}

function escapedForMarkdownCell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
}

function markdownRow(cells: readonly string[]): string {
  return `| ${cells.join(" | ")} |`;
}

export function markdownTableOf(
  columns: readonly Column[],
  records: readonly DatabaseRecord[],
  labelByRecordId: LabelByRecordId,
): string {
  const markdownCell = (column: Column, record: DatabaseRecord) => {
    const value = record.valueByColumnId[column.id];
    return escapedForMarkdownCell(typeof value === "boolean" ? String(value) : cellText(column, record, labelByRecordId));
  };
  return [
    markdownRow(columns.map(({ name }) => escapedForMarkdownCell(name))),
    markdownRow(columns.map(() => "---")),
    ...records.map((record) => markdownRow(columns.map((column) => markdownCell(column, record)))),
  ].join("\n");
}
