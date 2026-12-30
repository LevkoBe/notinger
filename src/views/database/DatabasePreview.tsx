import { Body, Box } from "@levkobe/c7one-dev";
import { EditableTable, useArrangedRows } from "@levkobe/c7one-dev/data";
import { useI18n } from "../../i18n/i18n";
import { useDatabase } from "./useDatabase";

const previewedRowCount = 5;

export function DatabasePreview({ databaseId }: { databaseId: string }) {
  const { tn } = useI18n();
  const { editableColumns, editableRows, views } = useDatabase(databaseId);
  const [{ arrangement }] = views;
  const { shownRows, hiddenRowCount } = useArrangedRows({ columns: editableColumns, rows: editableRows, arrangement });
  return (
    <Box width="fill" className="gap-2">
      <EditableTable
        framed={false}
        columns={editableColumns}
        rows={shownRows.slice(0, previewedRowCount)}
        arrangement={arrangement}
        hiddenRowCount={hiddenRowCount}
      />
      <Body muted size="sm" className="px-3">
        {tn("database.rowCount", shownRows.length)}
      </Body>
    </Box>
  );
}
