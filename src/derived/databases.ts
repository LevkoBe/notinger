import { rememberedPerObject } from "@levkobe/c7one-dev";
import { durationText, field, isIsoTime, localDateTimeText, type EditableColumn, type ReferencedRow, type Row } from "@levkobe/c7one-dev/data";
import type { Column, DatabaseRecord, NotebookTables } from "../data/data";
import type { ColumnKind } from "../data/schema";
import { inPositionOrder } from "./positions";

const fieldByColumnKind = {
  text: () => field.text(),
  number: () => field.number(),
  boolean: () => field.boolean(),
  choice: ({ choices = [] }: Column) => field.choice(choices),
  textList: () => field.textList(),
  date: () => field.date(),
  datetime: () => field.datetime(),
  duration: () => field.duration(),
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
  return { id: column.id, label: column.name, width: column.width, field: fieldByColumnKind[column.kind](column) };
}

export const editableRowOf = rememberedPerObject(
  ({ id, valueByColumnId }: DatabaseRecord): Row => ({ ...valueByColumnId, id }),
);

function textOf(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

interface CellTextContext {
  labelByRecordId: LabelByRecordId;
  locale: string;
}

export function textOfIsoTime(value: unknown): string {
  return isIsoTime(value) ? localDateTimeText(value).replace("T", " ") : "";
}

const cellTextByColumnKind: Partial<Record<ColumnKind, (value: unknown, context: CellTextContext) => string>> = {
  textList: (value) => (Array.isArray(value) ? value.join(", ") : ""),
  datetime: textOfIsoTime,
  duration: (value, { locale }) => (typeof value === "number" && value >= 0 ? durationText(value, locale) : ""),
  reference: (value, { labelByRecordId }) => labelByRecordId.get(textOf(value)) ?? "",
};

function cellText({ id, kind }: Column, { valueByColumnId }: DatabaseRecord, context: CellTextContext): string {
  const cellTextOf = cellTextByColumnKind[kind] ?? textOf;
  return cellTextOf(valueByColumnId[id], context);
}

export function recordText(record: DatabaseRecord, columns: readonly Column[], context: CellTextContext): string {
  return columns
    .map((column) => cellText(column, record, context))
    .filter(Boolean)
    .join("\n");
}

export function recordTextByDatabaseOf(
  columns: readonly Column[],
  records: readonly DatabaseRecord[],
  locale: string,
): ReadonlyMap<string, string> {
  const databaseIds = [...new Set(columns.map(({ databaseId }) => databaseId))];
  const columnsByDatabase = new Map(databaseIds.map((databaseId) => [databaseId, columnsOf(databaseId, columns)]));
  const context = { labelByRecordId: labelByRecordIdOf(referencedRecordsOf(columns, { columns, records })), locale };
  const textByDatabase = new Map<string, string>();
  for (const record of records) {
    const textBefore = textByDatabase.get(record.databaseId) ?? "";
    const text = recordText(record, columnsByDatabase.get(record.databaseId) ?? [], context);
    textByDatabase.set(record.databaseId, `${textBefore}\n${text}`);
  }
  return textByDatabase;
}

function exportedCellText(column: Column, record: DatabaseRecord, context: CellTextContext): string {
  const value = record.valueByColumnId[column.id];
  return typeof value === "boolean" ? String(value) : cellText(column, record, context);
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
  context: CellTextContext,
): string {
  return [
    markdownRow(columns.map(({ name }) => escapedForMarkdownCell(name))),
    markdownRow(columns.map(() => "---")),
    ...records.map((record) => markdownRow(columns.map((column) => escapedForMarkdownCell(exportedCellText(column, record, context))))),
  ].join("\n");
}

const htmlEntityBySign: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\n": "<br>" };

function htmlRow(cellTag: "th" | "td", texts: readonly string[]): string {
  const cells = texts.map((text) => `<${cellTag}>${text.replace(/[&<>\n]/g, (sign) => htmlEntityBySign[sign])}</${cellTag}>`);
  return `<tr>${cells.join("")}</tr>`;
}

export function htmlTableOf(
  columns: readonly Column[],
  records: readonly DatabaseRecord[],
  context: CellTextContext,
): string {
  const headingRow = htmlRow("th", columns.map(({ name }) => name));
  const rows = records.map((record) => htmlRow("td", columns.map((column) => exportedCellText(column, record, context))));
  return `<table>${headingRow}${rows.join("")}</table>`;
}
