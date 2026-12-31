import type { DatabaseRecord, Note } from "../data/data";

export interface NotebookSize {
  noteCount: number;
  fullestCanvasCount: number;
  longestTextLength: number;
  largestDatabaseCount: number;
}

function largestGroupCount<Item>(items: readonly Item[], groupOf: (item: Item) => string | undefined): number {
  const countByGroup = new Map<string | undefined, number>();
  let largestCount = 0;
  for (const item of items) {
    const count = (countByGroup.get(groupOf(item)) ?? 0) + 1;
    countByGroup.set(groupOf(item), count);
    largestCount = Math.max(largestCount, count);
  }
  return largestCount;
}

export function notebookSizeOf(notes: readonly Note[], records: readonly DatabaseRecord[]): NotebookSize {
  return {
    noteCount: notes.length,
    fullestCanvasCount: largestGroupCount(notes, ({ parentId }) => parentId),
    longestTextLength: notes.reduce((longest, { text }) => Math.max(longest, text.length), 0),
    largestDatabaseCount: largestGroupCount(records, ({ databaseId }) => databaseId),
  };
}
