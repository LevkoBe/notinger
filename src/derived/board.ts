import type { Row } from "@levkobe/c7one-dev/data";
import type { Column, View } from "../data/data";

export const emptyBoardColumn = "";

export interface RowOnBoard {
  id: string;
  column: string;
  row: Row;
}

export interface RowNeighbour {
  id: string;
  side: "before" | "after";
}

export function groupColumnOf({ groupColumnId }: View, columns: readonly Column[]): Column | undefined {
  return columns.find(({ id, kind }) => id === groupColumnId && kind === "choice");
}

export function boardCardsOf(rows: readonly Row[], { id: groupColumnId, choices = [] }: Column): RowOnBoard[] {
  const knownChoices = new Set<unknown>(choices);
  return rows.map((row) => {
    const value = row[groupColumnId];
    return { id: row.id, column: knownChoices.has(value) ? String(value) : emptyBoardColumn, row };
  });
}

export function boardColumnsOf(cards: readonly RowOnBoard[], { choices = [] }: Column, emptyLabel: string) {
  const hasEmptyColumn = cards.some(({ column }) => column === emptyBoardColumn);
  return [
    ...(hasEmptyColumn ? [{ value: emptyBoardColumn, label: emptyLabel }] : []),
    ...choices.map((choice) => ({ value: choice, label: choice })),
  ];
}

export function neighbourAt(
  cards: readonly RowOnBoard[],
  movedCardId: string,
  toColumn: string,
  toIndex: number,
): RowNeighbour | undefined {
  const otherCards = cards.filter(({ id, column }) => column === toColumn && id !== movedCardId);
  const nextCard = otherCards[toIndex];
  if (nextCard) return { id: nextCard.id, side: "before" };
  const lastCard = otherCards[otherCards.length - 1];
  return lastCard && { id: lastCard.id, side: "after" };
}
