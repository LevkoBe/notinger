import { createData, type NewRowOfTable, type RowOfTable } from "@levkobe/c7one-dev/data";
import { schema } from "./schema";

export type Note = RowOfTable<typeof schema, "notes">;
export type NewNote = NewRowOfTable<typeof schema, "notes">;
export type Link = RowOfTable<typeof schema, "links">;
export type NewLink = NewRowOfTable<typeof schema, "links">;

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
