import { hashPathOf, wrapRangesOf } from "@levkobe/c7one-dev";
import { describe, expect, it } from "vitest";
import { openNotebook } from "../../__tests__/testNotebook";

const seedByPath = import.meta.glob<unknown>("../../../seeds/*.json", { eager: true, import: "default" });

const textLinkAddress = /\]\((#\/[^)]*)\)/g;
const wrapOpening = /:wrap[[{]/g;

describe.each(Object.entries(seedByPath))("%s", (_path, seed) => {
  it("is a file the app can import, with every link leading somewhere", async () => {
    const seedRows = (await openNotebook()).current().backup.rowsOfBackup(seed);
    if (!seedRows) throw new Error("The seed isn't a Notinger file.");
    const { notes, links } = seedRows;
    const noteIds = new Set(notes.map(({ id }) => id));
    const ideaIds = new Set(notes.filter(({ kind }) => kind === "idea").map(({ id }) => id));
    const linkedIds = links.flatMap(({ fromId, toId }) => [fromId, toId]);
    const textLinkedIds = notes.flatMap(({ text }) => [...text.matchAll(textLinkAddress)].map(([, href]) => hashPathOf(href)!));

    expect(noteIds.size).toBe(notes.length);
    expect(notes.filter(({ parentId }) => parentId !== undefined && !ideaIds.has(parentId))).toEqual([]);
    expect([...linkedIds, ...textLinkedIds].filter((id) => !noteIds.has(id))).toEqual([]);
  });

  it("has only wraps the app recognises, each with its own id in the note", async () => {
    const { notes } = (await openNotebook()).current().backup.rowsOfBackup(seed)!;
    for (const { id, text } of notes) {
      const wrapIds = wrapRangesOf(text).map((wrap) => wrap.id);
      expect(wrapIds.length, id).toBe([...text.matchAll(wrapOpening)].length);
      expect(new Set(wrapIds).size, id).toBe(wrapIds.length);
    }
  });
});
