import { useMemo } from "react";
import type { EditableColumn, Row } from "@levkobe/c7one-dev/data";
import { useRows, type Column, type DatabaseRecord, type View } from "../../data/data";
import {
  columnsOf,
  editableColumnOf,
  editableRowOf,
  labelByRecordIdOf,
  labelColumnOf,
  viewsOf,
  type LabelByRecordId,
} from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import { useReferencedRecords } from "./useReferencedRecords";

export interface OpenDatabase {
  columns: readonly Column[];
  records: readonly DatabaseRecord[];
  labelByRecordId: LabelByRecordId;
  editableColumns: readonly EditableColumn[];
  editableRows: readonly Row[];
  views: readonly View[];
}

export function useDatabase(databaseId: string): OpenDatabase {
  const { t } = useI18n();
  const allColumns = useRows("columns");
  const allRecords = useRows("records");
  const allViews = useRows("views");
  const columns = useMemo(() => columnsOf(databaseId, allColumns), [databaseId, allColumns]);
  const referencedRecords = useReferencedRecords(columns);
  const editableColumns = useMemo(
    () =>
      columns.map((column): EditableColumn => {
        const { referencedDatabaseId } = column;
        if (!referencedDatabaseId) return editableColumnOf(column);
        return {
          ...editableColumnOf(column),
          referencedRows: referencedRecords
            .filter((record) => record.databaseId === referencedDatabaseId)
            .map(({ id, label }) => ({ id, label: label || t("database.untitledRow") })),
          isOptionCreatable: labelColumnOf(referencedDatabaseId, allColumns) !== undefined,
        };
      }),
    [columns, allColumns, referencedRecords, t],
  );
  const labelByRecordId = useMemo(() => labelByRecordIdOf(referencedRecords), [referencedRecords]);
  const records = useMemo(
    () => allRecords.filter((record) => record.databaseId === databaseId),
    [databaseId, allRecords],
  );
  const editableRows = useMemo(() => records.map(editableRowOf), [records]);
  const views = useMemo(() => viewsOf(databaseId, allViews), [databaseId, allViews]);
  return { columns, records, labelByRecordId, editableColumns, editableRows, views };
}
