import { defineSchema, field, table, type RowArrangement } from "@levkobe/c7one-dev/data";

export const columnKinds = ["text", "number", "boolean", "choice", "date", "reference"] as const;

export type ColumnKind = (typeof columnKinds)[number];

export const schema = defineSchema({
  notes: table(
    {
      kind: field.choice(["note", "idea", "database"]),
      text: field.text(),
      parentId: field.ref("notes").optional(),
      x: field.number(),
      y: field.number(),
      width: field.number().optional(),
    },
    { parentField: "parentId", version: 2 },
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
    },
    { version: 2 },
  ),
  records: table({
    databaseId: field.ref("notes"),
    valueByColumnId: field.json<Record<string, unknown>>(),
  }),
  views: table({
    databaseId: field.ref("notes"),
    name: field.text().optional(),
    arrangement: field.json<RowArrangement>(),
    position: field.number(),
  }),
});
