import { defineSchema, field, table, type RowArrangement } from "@levkobe/c7one-dev/data";

export const schemaWithNameSharing = defineSchema({
  notebook: table({ names: field.choice(["shared", "separate"]).optional() }),
  notes: table(
    {
      kind: field.choice(["note", "idea", "database"]),
      text: field.text(),
      parentId: field.ref("notes").optional(),
      x: field.number(),
      y: field.number(),
      width: field.number().optional(),
      names: field.choice(["shared", "separate"]).optional(),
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
      kind: field.choice(["text", "number", "boolean", "choice", "textList", "date", "datetime", "duration", "reference"]),
      choices: field.textList().optional(),
      referencedDatabaseId: field.ref("notes").optional(),
      position: field.number(),
    },
    { version: 3 },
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
      kind: field.choice(["table", "board"]).optional(),
      groupColumnId: field.ref("columns").optional(),
      arrangement: field.json<RowArrangement>(),
      position: field.number(),
    },
    { version: 2 },
  ),
});

export const backupWithNameSharing = {
  notebook: { version: 1, data: [{ id: "settings", names: "shared" }] },
  notes: {
    version: 3,
    data: [
      { id: "money", kind: "idea", text: "Money", x: 10, y: -20, names: "separate" },
      { id: "expenses", kind: "database", text: "Expenses", parentId: "money", x: 0, y: 0, width: 480 },
      { id: "shops", kind: "database", text: "Shops", x: 0, y: 600, width: 480 },
      { id: "plan", kind: "note", text: "Spend less, see [[old brackets]]", x: 400, y: 0 },
    ],
  },
  links: { version: 1, data: [{ id: "about", fromId: "plan", toId: "expenses" }] },
  columns: {
    version: 3,
    data: [
      { id: "what", databaseId: "expenses", name: "What", kind: "text", position: 0 },
      { id: "amount", databaseId: "expenses", name: "Amount", kind: "number", position: 1 },
      { id: "type", databaseId: "expenses", name: "Type", kind: "choice", choices: ["food", "home"], position: 2 },
      { id: "paid", databaseId: "expenses", name: "Paid", kind: "boolean", position: 3 },
      { id: "day", databaseId: "expenses", name: "Day", kind: "date", position: 4 },
      { id: "shop", databaseId: "expenses", name: "Shop", kind: "reference", referencedDatabaseId: "shops", position: 5 },
      { id: "tags", databaseId: "expenses", name: "Tags", kind: "textList", position: 6 },
      { id: "paidAt", databaseId: "expenses", name: "Paid at", kind: "datetime", position: 7 },
      { id: "spent", databaseId: "expenses", name: "Spent", kind: "duration", position: 8 },
      { id: "shopName", databaseId: "shops", name: "Name", kind: "text", position: 0 },
    ],
  },
  records: {
    version: 2,
    data: [
      {
        id: "milk",
        databaseId: "expenses",
        valueByColumnId: {
          what: "Milk",
          amount: 41.5,
          type: "food",
          paid: true,
          day: "2026-12-29",
          shop: "silpo",
          tags: ["urgent"],
          paidAt: "2026-12-29T10:00:00.000Z",
          spent: 90,
        },
      },
      { id: "empty", databaseId: "expenses", valueByColumnId: {}, position: -1 },
      { id: "silpo", databaseId: "shops", valueByColumnId: { shopName: "Silpo" } },
    ],
  },
  views: {
    version: 2,
    data: [
      { id: "expenses", databaseId: "expenses", arrangement: {}, position: 1 },
      {
        id: "unpaid",
        databaseId: "expenses",
        name: "Unpaid",
        arrangement: {
          sort: { columnId: "amount", direction: "desc" },
          filterByColumnId: { paid: { type: "is", value: false } },
        },
        position: 0,
      },
      { id: "byType", databaseId: "expenses", kind: "board", groupColumnId: "type", arrangement: {}, position: 2 },
    ],
  },
};
