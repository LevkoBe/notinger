import { defineSchema, field, table } from "@levkobe/c7one-dev/data";

export const schemaWithReferences = defineSchema({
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
      kind: field.choice(["text", "number", "boolean", "choice", "date", "reference"]),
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
});

export const backupWithReferences = {
  notes: {
    version: 2,
    data: [
      { id: "money", kind: "idea", text: "Money", x: 10, y: -20 },
      { id: "expenses", kind: "database", text: "Expenses", parentId: "money", x: 0, y: 0, width: 480 },
      { id: "shops", kind: "database", text: "Shops", x: 0, y: 600, width: 480 },
      { id: "plan", kind: "note", text: "Spend less", x: 400, y: 0 },
    ],
  },
  links: { version: 1, data: [{ id: "about", fromId: "plan", toId: "expenses" }] },
  columns: {
    version: 2,
    data: [
      { id: "what", databaseId: "expenses", name: "What", kind: "text", position: 0 },
      { id: "amount", databaseId: "expenses", name: "Amount", kind: "number", position: 1 },
      { id: "type", databaseId: "expenses", name: "Type", kind: "choice", choices: ["food", "home"], position: 2 },
      { id: "paid", databaseId: "expenses", name: "Paid", kind: "boolean", position: 3 },
      { id: "day", databaseId: "expenses", name: "Day", kind: "date", position: 4 },
      { id: "shop", databaseId: "expenses", name: "Shop", kind: "reference", referencedDatabaseId: "shops", position: 5 },
      { id: "shopName", databaseId: "shops", name: "Name", kind: "text", position: 0 },
    ],
  },
  records: {
    version: 1,
    data: [
      {
        id: "milk",
        databaseId: "expenses",
        valueByColumnId: { what: "Milk", amount: 41.5, type: "food", paid: true, day: "2026-12-29", shop: "silpo" },
      },
      { id: "empty", databaseId: "expenses", valueByColumnId: {} },
      { id: "silpo", databaseId: "shops", valueByColumnId: { shopName: "Silpo" } },
    ],
  },
};
