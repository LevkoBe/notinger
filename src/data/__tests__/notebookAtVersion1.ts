import { defineSchema, field, table } from "@levkobe/c7one-dev/data";

export const schemaAtVersion1 = defineSchema({
  notes: table(
    {
      kind: field.choice(["note", "idea"]),
      text: field.text(),
      parentId: field.ref("notes").optional(),
      x: field.number(),
      y: field.number(),
      width: field.number().optional(),
    },
    { parentField: "parentId" },
  ),
  links: table({
    fromId: field.ref("notes"),
    toId: field.ref("notes"),
    label: field.text().optional(),
  }),
});

export const backupAtVersion1 = {
  notes: {
    version: 1,
    data: [
      { id: "trees", kind: "idea", text: "Trees", x: 10, y: -20 },
      {
        id: "avl",
        kind: "note",
        text: 'AVL :wrap[keeps **balance**]{#k3 summary="balances"}, see [graphs](#/graphs)',
        parentId: "trees",
        x: 0,
        y: 0,
        width: 240,
      },
      { id: "graphs", kind: "note", text: "Graphs", x: 400, y: 0 },
    ],
  },
  links: { version: 1, data: [{ id: "isA", fromId: "avl", toId: "graphs", label: "is a" }] },
};
