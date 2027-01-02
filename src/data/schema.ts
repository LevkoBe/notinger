import { defineSchema, field, table, type RowArrangement } from "@levkobe/c7one-dev/data";

export const columnKinds = [
  "text",
  "number",
  "boolean",
  "choice",
  "textList",
  "date",
  "datetime",
  "duration",
  "reference",
] as const;

export type ColumnKind = (typeof columnKinds)[number];

export const nameSharings = ["shared", "separate"] as const;

export type NameSharing = (typeof nameSharings)[number];

export const viewKinds = ["table", "board"] as const;

export type ViewKind = (typeof viewKinds)[number];

export const schema = defineSchema({
  notebook: table({ names: field.choice(nameSharings).optional() }),
  notes: table(
    {
      kind: field.choice(["note", "idea", "database"]),
      text: field.text(),
      parentId: field.ref("notes").optional(),
      x: field.number(),
      y: field.number(),
      width: field.number().optional(),
      names: field.choice(nameSharings).optional(),
    },
    { parentField: "parentId", version: 3 },
  ),
  links: table({
    fromId: field.ref("notes"),
    toId: field.ref("notes"),
    label: field.text().optional(),
  }),
  columns: table(
    {
      databaseId: field.ref("notes"),
      name: field.text(),
      kind: field.choice(columnKinds),
      choices: field.textList().optional(),
      referencedDatabaseId: field.ref("notes").optional(),
      position: field.number(),
      width: field.number().optional(),
    },
    { version: 4 },
  ),
  records: table(
    {
      databaseId: field.ref("notes"),
      valueByColumnId: field.json<Record<string, unknown>>(),
      position: field.number().optional(),
    },
    { version: 2 },
  ),
  views: table(
    {
      databaseId: field.ref("notes"),
      name: field.text().optional(),
      kind: field.choice(viewKinds).optional(),
      groupColumnId: field.ref("columns").optional(),
      arrangement: field.json<RowArrangement>(),
      position: field.number(),
    },
    { version: 2 },
  ),
});
