import type { History, TableWriter } from "@levkobe/c7one-dev/data";
import { copyWithoutKeys } from "@levkobe/c7one-dev";
import type { Column, DatabaseRecord, NewColumn, NewDatabaseRecord, NewNote, Note, NotebookTables } from "../data/data";
import { columnsOf, FormulaRenaming, labelColumnOf, positionAfter, positionBetween, recordsOf, type RowNeighbour } from "../derived/derived";
import { saveTexts } from "./saveTexts";
import { swapPositions } from "./swapPositions";

export interface DatabaseAccess {
  readTables: () => NotebookTables;
  noteTable: TableWriter<Note, NewNote>;
  columnTable: TableWriter<Column, NewColumn>;
  recordTable: TableWriter<DatabaseRecord, NewDatabaseRecord>;
  inOneStep: History["inOneStep"];
}

export type ColumnSettings = Pick<Column, "name" | "kind"> & Partial<Pick<Column, "choices" | "referencedDatabaseId">>;

function isNumbered({ position }: DatabaseRecord): boolean {
  return position !== undefined;
}

export class DatabaseCommands {
  constructor(private readonly access: DatabaseAccess) {}

  addColumn(databaseId: string, settings: ColumnSettings): string {
    const position = positionAfter(columnsOf(databaseId, this.columns));
    return this.access.columnTable.insert({ databaseId, ...settings, position }).id;
  }

  changeColumn(id: string, settings: ColumnSettings): void {
    const column = this.columns.find((candidate) => candidate.id === id);
    if (!column) return;
    const renaming = new FormulaRenaming(column.databaseId, this.access.readTables());
    this.access.inOneStep(() => {
      saveTexts(this.access.noteTable, renaming.textsAfterRenamingColumn(column, settings.name));
      this.access.columnTable.update(id, settings);
    });
  }

  resizeColumn(id: string, width: number): void {
    this.access.columnTable.update(id, { width });
  }

  swapColumns(column: Column, otherColumn: Column): void {
    this.access.inOneStep(() => swapPositions(this.access.columnTable, column, otherColumn));
  }

  deleteColumn({ id: columnId, databaseId }: Column): void {
    const recordsWithValue = this.records.filter(
      (record) => record.databaseId === databaseId && columnId in record.valueByColumnId,
    );
    this.access.inOneStep(() => {
      for (const { id, valueByColumnId } of recordsWithValue) {
        this.access.recordTable.update(id, { valueByColumnId: copyWithoutKeys(valueByColumnId, [columnId]) });
      }
      this.access.columnTable.remove(columnId);
    });
  }

  addRecord(databaseId: string, valueByColumnId: DatabaseRecord["valueByColumnId"] = {}): string {
    const ownRecords = recordsOf(databaseId, this.records);
    const position = ownRecords.some(isNumbered) ? positionAfter(ownRecords) : undefined;
    return this.access.recordTable.insert({ databaseId, valueByColumnId, position }).id;
  }

  duplicateRecord(id: string): void {
    const record = this.recordById(id);
    if (!record) return;
    const { databaseId, valueByColumnId } = record;
    this.access.inOneStep(() => this.moveRecord(this.addRecord(databaseId, valueByColumnId), { id, side: "after" }));
  }

  moveRecord(id: string, neighbour: RowNeighbour): void {
    const record = this.recordById(id);
    if (!record) return;
    this.access.inOneStep(() => {
      if (!recordsOf(record.databaseId, this.records).every(isNumbered)) this.numberRecords(record.databaseId);
      if (this.positionNextTo(record, neighbour) === undefined) this.numberRecords(record.databaseId);
      this.access.recordTable.update(id, { position: this.positionNextTo(record, neighbour) });
    });
  }

  placeCard(id: string, columnId: string, choice: string | undefined, neighbour?: RowNeighbour): void {
    this.access.inOneStep(() => {
      this.setValue(id, columnId, choice);
      if (neighbour) this.moveRecord(id, neighbour);
    });
  }

  deleteRecord(id: string): void {
    this.access.recordTable.remove(id);
  }

  setValue(recordId: string, columnId: string, value: unknown): void {
    const record = this.recordById(recordId);
    if (!record) return;
    const otherValues = copyWithoutKeys(record.valueByColumnId, [columnId]);
    const valueByColumnId = value === undefined ? otherValues : { ...otherValues, [columnId]: value };
    this.access.recordTable.update(recordId, { valueByColumnId });
  }

  createOption(recordId: string, columnId: string, label: string): void {
    const column = this.columns.find(({ id }) => id === columnId);
    if (column?.kind === "choice") this.createChoice(recordId, column, label);
    if (column?.kind === "reference") this.createReferencedRecord(recordId, column, label);
  }

  private createChoice(recordId: string, column: Column, choice: string): void {
    this.access.inOneStep(() => {
      this.access.columnTable.update(column.id, { choices: [...(column.choices ?? []), choice] });
      this.setValue(recordId, column.id, choice);
    });
  }

  private createReferencedRecord(recordId: string, { id: columnId, referencedDatabaseId }: Column, label: string): void {
    const labelColumn = referencedDatabaseId && labelColumnOf(referencedDatabaseId, this.columns);
    if (!labelColumn) return;
    this.access.inOneStep(() => {
      const { databaseId, id: labelColumnId } = labelColumn;
      this.setValue(recordId, columnId, this.addRecord(databaseId, { [labelColumnId]: label }));
    });
  }

  private numberRecords(databaseId: string): void {
    recordsOf(databaseId, this.records).forEach(({ id }, position) => this.access.recordTable.update(id, { position }));
  }

  private positionNextTo({ id: movedId, databaseId }: DatabaseRecord, { id, side }: RowNeighbour): number | undefined {
    const otherRecords = recordsOf(databaseId, this.records).filter((record) => record.id !== movedId);
    const neighbourIndex = otherRecords.findIndex((record) => record.id === id);
    const nextIndex = side === "before" ? neighbourIndex : neighbourIndex + 1;
    return positionBetween(otherRecords[nextIndex - 1]?.position, otherRecords[nextIndex]?.position);
  }

  private recordById(id: string): DatabaseRecord | undefined {
    return this.records.find((record) => record.id === id);
  }

  private get columns(): readonly Column[] {
    return this.access.readTables().columns;
  }

  private get records(): readonly DatabaseRecord[] {
    return this.access.readTables().records;
  }
}
