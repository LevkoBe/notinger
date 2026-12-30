import { Body, Box } from "@levkobe/c7one-dev";
import { EditableTable } from "@levkobe/c7one-dev/data";
import { useI18n } from "../../i18n/i18n";
import { useDatabase } from "./useDatabase";

const previewedRowCount = 5;

export function DatabasePreview({ databaseId }: { databaseId: string }) {
  const { tn } = useI18n();
  const { editableColumns, editableRows } = useDatabase(databaseId);
  return (
    <Box width="fill" className="gap-2">
      <EditableTable framed={false} columns={editableColumns} rows={editableRows.slice(0, previewedRowCount)} />
      <Body muted size="sm" className="px-3">
        {tn("database.rowCount", editableRows.length)}
      </Body>
    </Box>
  );
}
