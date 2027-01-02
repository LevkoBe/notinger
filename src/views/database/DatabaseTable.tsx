import { useState } from "react";
import type { Entries } from "@levkobe/c7one-dev";
import { EditableTable } from "@levkobe/c7one-dev/data";
import { ArrowDown, ArrowUp, CopyPlus, Trash2 } from "lucide-react";
import { useDatabaseCommands, useViewCommands, type ColumnSettings } from "../../commands/commands";
import type { Column } from "../../data/data";
import type { RowNeighbour } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import { ColumnDialog } from "./ColumnDialog";
import { useColumnMenu } from "./useColumnMenu";
import { isSortedView, type ViewOfRowsProps } from "./viewOfRows";

interface DatabaseTableProps extends ViewOfRowsProps {
  onEnter: (databaseId: string) => void;
}

export function DatabaseTable({ database, view, rows, hiddenRowCount, isSearching, onEnter }: DatabaseTableProps) {
  const { t } = useI18n();
  const commands = useDatabaseCommands();
  const viewCommands = useViewCommands();
  const [editedColumn, setEditedColumn] = useState<Column | "new">();
  const { databaseId } = view;
  const { columns, editableColumns } = database;
  const columnMenu = useColumnMenu({ columns, commands, onEdit: setEditedColumn, onEnter });

  const rowMenu = ({ id }: { id: string }): Entries => {
    const index = rows.findIndex((row) => row.id === id);
    const moveNextTo = (neighbourId: string | undefined, side: RowNeighbour["side"]) => ({
      disabled: neighbourId === undefined || isSortedView(view, database),
      onSelect: () => neighbourId && commands.moveRecord(id, { id: neighbourId, side }),
    });
    return [
      { label: t("order.moveUp"), icon: ArrowUp, ...moveNextTo(rows[index - 1]?.id, "before") },
      { label: t("order.moveDown"), icon: ArrowDown, ...moveNextTo(rows[index + 1]?.id, "after") },
      { label: t("database.duplicateRow"), icon: CopyPlus, shortcut: "Ctrl+D", onSelect: () => commands.duplicateRecord(id) },
      "-",
      { label: t("database.deleteRow"), icon: Trash2, tone: "error", onSelect: () => commands.deleteRecord(id) },
    ];
  };
  const saveColumn = (settings: ColumnSettings) => {
    if (editedColumn === "new") commands.addColumn(databaseId, settings);
    else if (editedColumn) commands.changeColumn(editedColumn.id, settings);
  };
  return (
    <>
      <EditableTable
        columns={editableColumns}
        rows={rows}
        arrangement={view.arrangement}
        onArrangementChange={(changed) => viewCommands.changeArrangement(view, changed)}
        hiddenRowCount={hiddenRowCount}
        onCellChange={(rowId, columnId, value) => commands.setValue(rowId, columnId, value)}
        onOptionCreate={(rowId, columnId, label) => commands.createOption(rowId, columnId, label)}
        onAddRow={isSearching ? undefined : () => commands.addRecord(databaseId)}
        onAddColumn={() => setEditedColumn("new")}
        onColumnResize={(columnId, width) => commands.resizeColumn(columnId, width)}
        columnMenu={columnMenu}
        rowMenu={rowMenu}
      />
      {editedColumn && (
        <ColumnDialog
          databaseId={databaseId}
          column={editedColumn === "new" ? undefined : editedColumn}
          onSave={saveColumn}
          onClose={() => setEditedColumn(undefined)}
        />
      )}
    </>
  );
}
