import type { History, TableWriter } from "@levkobe/c7one-dev/data";
import { copyWithoutKeys } from "@levkobe/c7one-dev";
import type { Column, DatabaseRecord, NewColumn, NewDatabaseRecord, NotebookTables } from "../data/data";
import { columnsOf, labelColumnOf } from "../derived/derived";

export interface DatabaseAccess {
  readTables: () => NotebookTables;
  columnTable: TableWriter<Column, NewColumn>;
  recordTable: TableWriter<DatabaseRecord, NewDatabaseRecord>;
  inOneStep: History["inOneStep"];
}

export type ColumnSettings = Pick<Column, "name" | "kind"> & Partial<Pick<Column, "choices" | "referencedDatabaseId">>;

export class DatabaseCommands {
  constructor(private readonly access: DatabaseAccess) {}

  addColumn(databaseId: string, settings: ColumnSettings): void {
    const positions = columnsOf(databaseId, this.columns).map(({ position }) => position);
    this.access.columnTable.insert({ databaseId, ...settings, position: Math.max(-1, ...positions) + 1 });
  }

  changeColumn(id: string, settings: ColumnSettings): void {
    this.access.columnTable.update(id, settings);
  }

  swapColumns(column: Column, otherColumn: Column): void {
    this.access.inOneStep(() => {
      this.access.columnTable.update(column.id, { position: otherColumn.position });
      this.access.columnTable.update(otherColumn.id, { position: column.position });
    });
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

  addRecord(databaseId: string): void {
    this.access.recordTable.insert({ databaseId, valueByColumnId: {} });
  }

  deleteRecord(id: string): void {
    this.access.recordTable.remove(id);
  }

  setValue(recordId: string, columnId: string, value: unknown): void {
    const record = this.records.find(({ id }) => id === recordId);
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
      const referencedRecord = this.access.recordTable.insert({ databaseId, valueByColumnId: { [labelColumnId]: label } });
      this.setValue(recordId, columnId, referencedRecord.id);
    });
  }

  private get columns(): readonly Column[] {
    return this.access.readTables().columns;
  }

  private get records(): readonly DatabaseRecord[] {
    return this.access.readTables().records;
  }
}
