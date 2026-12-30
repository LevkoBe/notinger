import { describe, expect, it } from "vitest";
import type { Link, Note } from "../../data/data";
import { breadcrumbOf, contentsOf, markdownOf, matchesIn, nearestShownCanvas, nextIdeasToOpen, visibleLinksOn } from "../derived";

function noteOf(id: string, parentId?: string, place: { x?: number; y?: number } = {}): Note {
  const kind = id === id.toUpperCase() ? "idea" : "note";
  return { id, kind, text: id, parentId, x: 0, y: 0, width: undefined, names: undefined, ...place };
}

const notes = [
  noteOf("TREES"),
  noteOf("AVL", "TREES"),
  noteOf("balance", "AVL"),
  noteOf("rotation", "AVL"),
  noteOf("leaf", "TREES"),
  noteOf("graph"),
  noteOf("EMPTY"),
];
const linkOf = (fromId: string, toId: string, label?: string): Link => ({ id: `${fromId}-${toId}`, fromId, toId, label });

describe("breadcrumbOf", () => {
  it("lists the way down, and nothing for an unknown id", () => {
    expect(breadcrumbOf(notes, "balance").map(({ id }) => id)).toEqual(["TREES", "AVL", "balance"]);
    expect(breadcrumbOf(notes, undefined)).toEqual([]);
    expect(breadcrumbOf(notes, "gone")).toEqual([]);
  });
});

describe("visibleLinksOn", () => {
  const endsOn = (canvasId: string | undefined, ...links: Link[]) =>
    visibleLinksOn(canvasId, notes, links).map(({ from, to, count, label }) => ({ from, to, count, label }));

  it("draws a link whose ends are both here, with its label", () => {
    expect(endsOn("AVL", linkOf("balance", "rotation", "needs"))).toEqual([
      { from: "balance", to: "rotation", count: undefined, label: "needs" },
    ]);
  });

  it("draws an end two levels down at the idea that holds it", () => {
    expect(endsOn(undefined, linkOf("balance", "graph"))).toMatchObject([{ from: "TREES", to: "graph" }]);
    expect(endsOn("TREES", linkOf("balance", "leaf"))).toMatchObject([{ from: "AVL", to: "leaf" }]);
  });

  it("hides a link inside one idea from outside, and an end that lies elsewhere from inside", () => {
    expect(endsOn(undefined, linkOf("balance", "rotation"))).toEqual([]);
    expect(endsOn("TREES", linkOf("balance", "graph"))).toEqual([]);
  });

  it("survives ideas that lie inside each other", () => {
    const looped = [noteOf("ONE", "TWO"), noteOf("TWO", "ONE"), noteOf("free")];
    expect(visibleLinksOn(undefined, looped, [linkOf("ONE", "free")])).toEqual([]);
  });

  it("merges links that join the same pair, whichever way they were drawn", () => {
    const links = [linkOf("balance", "graph", "one"), linkOf("graph", "leaf", "two")];
    expect(endsOn(undefined, ...links)).toEqual([{ from: "TREES", to: "graph", count: 2, label: undefined }]);
    expect(visibleLinksOn(undefined, notes, links)[0].linkIds).toEqual(["balance-graph", "graph-leaf"]);
  });
});

describe("markdownOf", () => {
  it("reads top to bottom, then left to right, with an idea as a heading above its contents", () => {
    const placed = [
      noteOf("below", undefined, { y: 100 }),
      noteOf("right", undefined, { x: 50 }),
      noteOf("left"),
      noteOf("IDEA", undefined, { y: 50 }),
      noteOf("DEEPER", "IDEA", { y: 9 }),
      noteOf("inside", "DEEPER"),
      noteOf("other"),
    ];
    expect(markdownOf(["below", "right", "left", "IDEA"], { notes: placed, columns: [], records: [] }, "en")).toBe(
      "left\n\nright\n\n# IDEA\n\n## DEEPER\n\ninside\n\nbelow",
    );
  });
});

describe("matchesIn", () => {
  const placed = [
    noteOf("below", undefined, { y: 100 }),
    noteOf("right", undefined, { x: 50 }),
    noteOf("left"),
    noteOf("IDEA", undefined, { y: 50 }),
    noteOf("DEEPER", "IDEA", { y: 9 }),
    noteOf("inside", "DEEPER"),
  ];
  const found = (canvasId: string | undefined, pattern: RegExp, searched = placed) =>
    matchesIn(canvasId, { notes: searched, recordTextByDatabase: new Map() }, pattern).map(({ note, path }) => [...path.map(({ id }) => id), note.id].join(" › "));

  it("lists matches in reading order, each with the way to it", () => {
    expect(found(undefined, /e/giu)).toEqual(["left", "IDEA", "IDEA › DEEPER", "IDEA › DEEPER › inside", "below"]);
  });

  it("searches only inside the given canvas, with paths that start there", () => {
    expect(found("IDEA", /e/giu)).toEqual(["DEEPER", "DEEPER › inside"]);
    expect(found("DEEPER", /e/giu)).toEqual(["inside"]);
  });

  it("ignores empty matches, but not the others of the same pattern", () => {
    expect(found(undefined, /g*/giu)).toEqual(["right"]);
    expect(found(undefined, /z*/giu)).toEqual([]);
  });

  it("gives the same answer when the same pattern is used again", () => {
    const pattern = /e/giu;
    expect(found(undefined, pattern)).toEqual(found(undefined, pattern));
  });

  it("survives ideas that lie inside each other", () => {
    expect(found("ONE", /o/giu, [noteOf("ONE", "TWO"), noteOf("TWO", "ONE")])).toEqual(["TWO"]);
  });
});

describe("open ideas", () => {
  const openIds = (...ids: string[]) => (id: string) => ids.includes(id);
  const trees = notes.filter(({ id }) => id === "TREES");

  it("opens one level at a time", () => {
    expect(nextIdeasToOpen(trees, notes, openIds())).toEqual(["TREES"]);
    expect(nextIdeasToOpen(trees, notes, openIds("TREES"))).toEqual(["AVL"]);
    expect(nextIdeasToOpen(trees, notes, openIds("TREES", "AVL"))).toEqual([]);
  });

  it("finds everything inside, at any depth", () => {
    expect(contentsOf(["TREES", "graph"], notes).map(({ id }) => id)).toEqual(["TREES", "AVL", "balance", "rotation", "leaf", "graph"]);
  });

  it("falls back to the nearest canvas on screen", () => {
    const shown = (canvasId: string | undefined, screenId: string | undefined, ...ids: string[]) =>
      nearestShownCanvas(canvasId, screenId, notes, openIds(...ids));
    expect(shown("AVL", undefined, "TREES", "AVL")).toBe("AVL");
    expect(shown("AVL", undefined, "TREES")).toBe("TREES");
    expect(shown("AVL", undefined, "AVL")).toBeUndefined();
    expect(shown("AVL", "TREES", "AVL")).toBe("AVL");
    expect(shown("gone", "TREES", "AVL")).toBe("TREES");
    expect(shown("TREES", "TREES")).toBe("TREES");
  });
});
