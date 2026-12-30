interface PositionedRow {
  id: string;
  position: number;
}

interface TableWithPositions {
  update(id: string, changes: { position: number }): void;
}

export function swapPositions(table: TableWithPositions, row: PositionedRow, otherRow: PositionedRow): void {
  table.update(row.id, { position: otherRow.position });
  table.update(otherRow.id, { position: row.position });
}
