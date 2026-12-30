import { createData, type NewRowOfTable, type RowOfTable } from "@levkobe/c7one-dev/data";
import { schema } from "./schema";

export type NotebookSettings = RowOfTable<typeof schema, "notebook">;
export type NewNotebookSettings = NewRowOfTable<typeof schema, "notebook">;
export type Note = RowOfTable<typeof schema, "notes">;
export type NewNote = NewRowOfTable<typeof schema, "notes">;
export type Link = RowOfTable<typeof schema, "links">;
export type NewLink = NewRowOfTable<typeof schema, "links">;
export type Column = RowOfTable<typeof schema, "columns">;
export type NewColumn = NewRowOfTable<typeof schema, "columns">;
export type DatabaseRecord = RowOfTable<typeof schema, "records">;
export type NewDatabaseRecord = NewRowOfTable<typeof schema, "records">;
export type View = RowOfTable<typeof schema, "views">;
export type NewView = NewRowOfTable<typeof schema, "views">;

export interface NotebookTables {
  notebook: readonly NotebookSettings[];
  notes: readonly Note[];
  links: readonly Link[];
  columns: readonly Column[];
  records: readonly DatabaseRecord[];
  views: readonly View[];
}

export const {
  DataProvider,
  useRows,
  useRow,
  useTable,
  useReadEveryTable,
  useHistory,
  useBackup,
  useDataStatus,
  useIsLoaded,
} = createData(schema);
