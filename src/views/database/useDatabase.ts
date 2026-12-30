import { useMemo } from "react";
import type { EditableColumn, Row } from "@levkobe/c7one-dev/data";
import { useRows, type Column, type DatabaseRecord } from "../../data/data";
import { columnsOf, editableColumnOf, editableRowOf } from "../../derived/derived";

export interface OpenDatabase {
  columns: readonly Column[];
  records: readonly DatabaseRecord[];
  editableColumns: readonly EditableColumn[];
  editableRows: readonly Row[];
}

export function useDatabase(databaseId: string): OpenDatabase {
  const allColumns = useRows("columns");
  const allRecords = useRows("records");
  const columns = useMemo(() => columnsOf(databaseId, allColumns), [databaseId, allColumns]);
  const editableColumns = useMemo(() => columns.map(editableColumnOf), [columns]);
  const records = useMemo(
    () => allRecords.filter((record) => record.databaseId === databaseId),
    [databaseId, allRecords],
  );
  const editableRows = useMemo(() => records.map(editableRowOf), [records]);
  return { columns, records, editableColumns, editableRows };
}
