import { defineSchema, field, table } from "@levkobe/c7one-dev/data";

export const schema = defineSchema({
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
