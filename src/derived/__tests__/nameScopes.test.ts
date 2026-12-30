import { describe, expect, it } from "vitest";
import type { Note } from "../../data/data";
import type { NameSharing } from "../../data/schema";
import { NameScopes } from "../derived";

function ideaOf(id: string, parentId?: string, names?: NameSharing): Note {
  return { id, kind: "idea", text: id, parentId, x: 0, y: 0, width: undefined, names };
}

function scopeIdsOf(notes: Note[], sharingOfFirstCanvas?: NameSharing) {
  const notebook = sharingOfFirstCanvas ? [{ id: "only", names: sharingOfFirstCanvas }] : [];
  const scopes = new NameScopes({ notes, notebook });
  return Object.fromEntries(notes.map(({ id }) => [id, scopes.scopeIdOf(id) ?? "first"]));
}

describe("the scope of a canvas", () => {
  it("is its own while nothing is shared", () => {
    const notes = [ideaOf("money"), ideaOf("plans", "money"), ideaOf("trips")];
    const own = { money: "money", plans: "plans", trips: "trips" };
    expect(scopeIdsOf(notes)).toEqual(own);
    expect(scopeIdsOf(notes, "separate")).toEqual(own);
  });

  it("is the first canvas everywhere once that shares its names, except in ideas with a setting", () => {
    const notes = [
      ideaOf("money"),
      ideaOf("plans", "money"),
      ideaOf("old", undefined, "shared"),
      ideaOf("inOld", "old"),
      ideaOf("loose", "plans", "separate"),
      ideaOf("inLoose", "loose"),
    ];
    expect(scopeIdsOf(notes, "shared")).toEqual({
      money: "first",
      plans: "first",
      old: "old",
      inOld: "old",
      loose: "loose",
      inLoose: "inLoose",
    });
  });

  it("is one for a shared idea and everything in it, and not for its neighbours", () => {
    const notes = [ideaOf("money", undefined, "shared"), ideaOf("plans", "money"), ideaOf("deep", "plans"), ideaOf("trips")];
    expect(scopeIdsOf(notes)).toEqual({ money: "money", plans: "money", deep: "money", trips: "trips" });
  });

  it("does not depend on the order in which canvases are asked for", () => {
    const notes = [ideaOf("deep", "plans"), ideaOf("plans", "money"), ideaOf("money", undefined, "shared")];
    expect(scopeIdsOf(notes)).toEqual({ money: "money", plans: "money", deep: "money" });
  });

  it("survives ideas that contain each other in a damaged file", () => {
    expect(() => scopeIdsOf([ideaOf("a", "b"), ideaOf("b", "a")])).not.toThrow();
  });
});
