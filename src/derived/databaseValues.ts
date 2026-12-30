import type { useLibI18n } from "@levkobe/c7one-dev";
import { arrangedRowsOf, columnValuesOf, type EditableColumn, type Row } from "@levkobe/c7one-dev/data";
import type { FormulaColumn, FormulaValue } from "@levkobe/c7one-dev/formulas";
import type { Column, NotebookTables, View } from "../data/data";
import type { ColumnKind } from "../data/schema";
import { columnsOf, editableColumnOf, editableRowOf, recordsOf, referencedRecordsOf, textOfIsoTime } from "./databases";

export type LanguageTexts = Pick<ReturnType<typeof useLibI18n>, "locale" | "t">;

function formulaValueOf(cellValue: unknown, kind: ColumnKind): FormulaValue | undefined {
  const value = kind === "datetime" ? textOfIsoTime(cellValue) : cellValue;
  return typeof value === "number" || (typeof value === "string" && value !== "") ? value : undefined;
}

export class DatabaseValues {
  readonly columns: readonly Column[];
  private knownEditableColumns?: readonly EditableColumn[];
  private knownRows?: readonly Row[];
  private readonly rowsByViewId = new Map<string, readonly Row[]>();

  constructor(
    private readonly databaseId: string,
    private readonly tables: Pick<NotebookTables, "columns" | "records">,
    private readonly texts: LanguageTexts,
  ) {
    this.columns = columnsOf(databaseId, tables.columns);
  }

  valuesOf(column: Column, view?: View): FormulaColumn {
    const editableColumn = this.editableColumns.find(({ id }) => id === column.id)!;
    const rows = view ? this.rowsOfView(view) : this.rows;
    return columnValuesOf({ column: editableColumn, rows, ...this.texts }).map((value) => formulaValueOf(value, column.kind));
  }

  private rowsOfView({ id, arrangement }: View): readonly Row[] {
    const knownRows = this.rowsByViewId.get(id);
    if (knownRows) return knownRows;
    const rows = arrangedRowsOf({ columns: this.editableColumns, rows: this.rows, arrangement, ...this.texts });
    this.rowsByViewId.set(id, rows);
    return rows;
  }

  private get editableColumns(): readonly EditableColumn[] {
    return (this.knownEditableColumns ??= this.withReferencedRows());
  }

  private withReferencedRows(): readonly EditableColumn[] {
    const referencedRecords = referencedRecordsOf(this.columns, this.tables);
    return this.columns.map((column) => ({
      ...editableColumnOf(column),
      referencedRows: referencedRecords.filter(({ databaseId }) => databaseId === column.referencedDatabaseId),
    }));
  }

  private get rows(): readonly Row[] {
    return (this.knownRows ??= recordsOf(this.databaseId, this.tables.records).map(editableRowOf));
  }
}
