import { rememberedPerObject } from "@levkobe/c7one-dev";
import { field, type EditableColumn, type Row } from "@levkobe/c7one-dev/data";
import type { Column, DatabaseRecord } from "../data/data";
import type { ColumnKind } from "../data/schema";

const fieldByColumnKind = {
  text: () => field.text(),
  number: () => field.number(),
  boolean: () => field.boolean(),
  choice: ({ choices = [] }: Column) => field.choice(choices),
  date: () => field.date(),
} satisfies Record<ColumnKind, (column: Column) => EditableColumn["field"]>;

export function columnsOf(databaseId: string, columns: readonly Column[]): Column[] {
  return columns.filter((column) => column.databaseId === databaseId).sort((a, b) => a.position - b.position);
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

export function recordText({ valueByColumnId }: DatabaseRecord, columns: readonly Column[]): string {
  return columns
    .map(({ id }) => textOf(valueByColumnId[id]))
    .filter(Boolean)
    .join("\n");
}

export function recordTextByDatabaseOf(
  columns: readonly Column[],
  records: readonly DatabaseRecord[],
): ReadonlyMap<string, string> {
  const databaseIds = [...new Set(columns.map(({ databaseId }) => databaseId))];
  const columnsByDatabase = new Map(databaseIds.map((databaseId) => [databaseId, columnsOf(databaseId, columns)]));
  const textByDatabase = new Map<string, string>();
  for (const record of records) {
    const textBefore = textByDatabase.get(record.databaseId) ?? "";
    const text = recordText(record, columnsByDatabase.get(record.databaseId) ?? []);
    textByDatabase.set(record.databaseId, `${textBefore}\n${text}`);
  }
  return textByDatabase;
}

function markdownCell(value: unknown): string {
  return (typeof value === "boolean" ? String(value) : textOf(value)).replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
}

function markdownRow(cells: readonly string[]): string {
  return `| ${cells.join(" | ")} |`;
}

export function markdownTableOf(columns: readonly Column[], records: readonly DatabaseRecord[]): string {
  return [
    markdownRow(columns.map(({ name }) => markdownCell(name))),
    markdownRow(columns.map(() => "---")),
    ...records.map(({ valueByColumnId }) => markdownRow(columns.map(({ id }) => markdownCell(valueByColumnId[id])))),
  ].join("\n");
}
