import { expect, it } from "vitest";
import type { DatabaseRecord, Note } from "../../data/data";
import { notebookSizeOf } from "../derived";

function noteOn(parentId: string | undefined, text: string): Note {
  return { id: text, kind: "note", text, parentId, x: 0, y: 0, width: undefined, names: undefined };
}

function recordOf(databaseId: string, id: string): DatabaseRecord {
  return { id, databaseId, valueByColumnId: {}, position: undefined };
}

it("finds the fullest canvas, the longest text and the largest database, not their totals", () => {
  const notes = [noteOn(undefined, "a"), noteOn("idea", "bb"), noteOn("idea", "cccc"), noteOn("other", "dd")];
  const records = [recordOf("d1", "1"), recordOf("d2", "2"), recordOf("d2", "3")];
  expect(notebookSizeOf(notes, records)).toEqual({
    noteCount: 4,
    fullestCanvasCount: 2,
    longestTextLength: 4,
    largestDatabaseCount: 2,
  });
});

it("is all zeros for an empty notebook", () => {
  expect(Object.values(notebookSizeOf([], []))).toEqual([0, 0, 0, 0]);
});
