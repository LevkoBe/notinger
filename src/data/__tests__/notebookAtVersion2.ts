import { defineSchema, field, table } from "@levkobe/c7one-dev/data";

export const schemaAtVersion2 = defineSchema({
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
  columns: table({
    databaseId: field.ref("notes"),
    name: field.text(),
    kind: field.choice(["text", "number", "boolean", "choice", "date"]),
    choices: field.textList().optional(),
    position: field.number(),
  }),
  records: table({
    databaseId: field.ref("notes"),
    valueByColumnId: field.json<Record<string, unknown>>(),
  }),
});

export const backupAtVersion2 = {
  notes: {
    version: 2,
    data: [
      { id: "money", kind: "idea", text: "Money", x: 10, y: -20 },
      { id: "expenses", kind: "database", text: "Expenses", parentId: "money", x: 0, y: 0, width: 480 },
      { id: "plan", kind: "note", text: "Spend less", x: 400, y: 0 },
    ],
  },
  links: { version: 1, data: [{ id: "about", fromId: "plan", toId: "expenses" }] },
  columns: {
    version: 1,
    data: [
      { id: "what", databaseId: "expenses", name: "What", kind: "text", position: 0 },
      { id: "amount", databaseId: "expenses", name: "Amount", kind: "number", position: 1 },
      { id: "type", databaseId: "expenses", name: "Type", kind: "choice", choices: ["food", "home"], position: 2 },
      { id: "paid", databaseId: "expenses", name: "Paid", kind: "boolean", position: 3 },
      { id: "day", databaseId: "expenses", name: "Day", kind: "date", position: 4 },
    ],
  },
  records: {
    version: 1,
    data: [
      {
        id: "milk",
        databaseId: "expenses",
        valueByColumnId: { what: "Milk", amount: 41.5, type: "food", paid: true, day: "2026-12-29" },
      },
      { id: "empty", databaseId: "expenses", valueByColumnId: {} },
    ],
  },
};
