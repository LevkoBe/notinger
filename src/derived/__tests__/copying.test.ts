import { describe, expect, it } from "vitest";
import type { Column, DatabaseRecord, Note } from "../../data/data";
import { copiedClippingOf, withShortNoteLinks } from "../derived";

function noteOf(id: string, kind: Note["kind"]): Note {
  return { id, kind, text: id, parentId: undefined, x: 0, y: 0, width: undefined, names: undefined };
}

function columnOf(id: string, kind: Column["kind"], position: number): Column {
  return { id, databaseId: "costs", name: id, kind, choices: undefined, referencedDatabaseId: undefined, position, width: undefined };
}

const record: DatabaseRecord = {
  id: "r1",
  databaseId: "costs",
  valueByColumnId: { What: "A < B & C\nD", Paid: true },
  position: undefined,
};
const tables = {
  notes: [noteOf("costs", "database"), noteOf("text", "note")],
  links: [],
  columns: [columnOf("What", "text", 0), columnOf("Paid", "boolean", 1)],
  records: [record],
  views: [],
};

describe("a copied database", () => {
  it("is a table for other programs, with its signs kept as text", () => {
    const table = document.createElement("div");
    table.innerHTML = copiedClippingOf(["costs"], tables, "en").html!;
    const cellTexts = [...table.querySelectorAll("tr")].map((row) => [...row.children].map(({ textContent }) => textContent));
    expect(cellTexts).toEqual([["What", "Paid"], ["A < B & CD", "true"]]);
    expect(table.querySelectorAll("td br")).toHaveLength(1);
  });

  it("is only markdown when other cards are copied with it", () => {
    expect(copiedClippingOf(["costs", "text"], tables, "en").html).toBeUndefined();
    expect(copiedClippingOf(["text"], tables, "en").html).toBeUndefined();
  });
});

describe("a pasted address of a note", () => {
  const titleOf = (id: string) => (id === "abc-1" ? "My [note]" : undefined);
  const address = "http://localhost:7412/#/abc-1";

  it.each([
    [address, "", "[My \\[note\\]](#/abc-1)"],
    [`see ${address}.`, "", "see [My \\[note\\]](#/abc-1)."],
    [`[mine](${address})`, "", "[mine](#/abc-1)"],
    [address, "text [mine](", "#/abc-1"],
    [`[${address}](${address})`, "", "[My \\[note\\]](#/abc-1)"],
    ["https://example.com/#/other", "", "https://example.com/#/other"],
    ["https://example.com/page", "", "https://example.com/page"],
  ])("%s after %j becomes %s", (pastedText, textBefore, expected) => {
    expect(withShortNoteLinks(pastedText, textBefore, titleOf)).toBe(expected);
  });
});
