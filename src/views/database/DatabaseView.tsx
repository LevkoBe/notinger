import { useMemo, useState } from "react";
import { Box, FindBar, useShortcuts, type Entries } from "@levkobe/c7one-dev";
import { EditableTable } from "@levkobe/c7one-dev/data";
import { ArrowLeft, ArrowRight, Pencil, Trash2 } from "lucide-react";
import { useDatabaseCommands, type ColumnSettings, type DatabaseCommands } from "../../commands/commands";
import type { Column } from "../../data/data";
import { hasNonEmptyMatch, recordText } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import type { FindOpening } from "../find/find";
import { ColumnDialog } from "./ColumnDialog";
import { useDatabase } from "./useDatabase";

interface DatabaseViewProps extends FindOpening {
  databaseId: string;
  onLeave: () => void;
}

function useFoundRows(databaseId: string, isFindOpen: boolean) {
  const { columns, records, editableColumns, editableRows } = useDatabase(databaseId);
  const [pattern, setPattern] = useState<RegExp | null>(null);
  const activePattern = isFindOpen ? pattern : null;
  const foundRows = useMemo(
    () =>
      activePattern
        ? editableRows.filter((_row, index) => hasNonEmptyMatch(recordText(records[index], columns), activePattern))
        : editableRows,
    [activePattern, editableRows, records, columns],
  );
  return { columns, editableColumns, foundRows, isFiltered: activePattern !== null, setPattern };
}

interface ColumnMenuOptions {
  columns: readonly Column[];
  commands: DatabaseCommands;
  onEdit: (column: Column) => void;
}

function useColumnMenu({ columns, commands, onEdit }: ColumnMenuOptions) {
  const { t } = useI18n();
  return ({ id }: { id: string }): Entries => {
    const index = columns.findIndex((column) => column.id === id);
    const column = columns[index];
    const swapWith = (neighbour: Column | undefined) => ({
      disabled: neighbour === undefined,
      onSelect: () => neighbour && commands.swapColumns(column, neighbour),
    });
    return [
      { label: t("column.edit"), icon: Pencil, onSelect: () => onEdit(column) },
      { label: t("column.moveLeft"), icon: ArrowLeft, ...swapWith(columns[index - 1]) },
      { label: t("column.moveRight"), icon: ArrowRight, ...swapWith(columns[index + 1]) },
      "-",
      { label: t("column.delete"), icon: Trash2, tone: "error", onSelect: () => commands.deleteColumn(column) },
    ];
  };
}

export function DatabaseView({ databaseId, onLeave, isFindOpen, onFindOpenChange }: DatabaseViewProps) {
  const { t } = useI18n();
  const commands = useDatabaseCommands();
  const { columns, editableColumns, foundRows, isFiltered, setPattern } = useFoundRows(databaseId, isFindOpen);
  const [editedColumn, setEditedColumn] = useState<Column | "new">();
  const columnMenu = useColumnMenu({ columns, commands, onEdit: setEditedColumn });
  useShortcuts([{ label: t("canvas.goUp"), shortcut: "Esc", onSelect: onLeave }]);

  const saveColumn = (settings: ColumnSettings) => {
    if (editedColumn === "new") commands.addColumn(databaseId, settings);
    else if (editedColumn) commands.changeColumn(editedColumn.id, settings);
  };
  return (
    <Box width="fill" height="fill" className="gap-3 p-3">
      <FindBar
        open={isFindOpen}
        onOpenChange={onFindOpenChange}
        matchCount={foundRows.length}
        onCurrentIndexChange={() => undefined}
        onPatternChange={setPattern}
        width="fill"
      />
      <EditableTable
        columns={editableColumns}
        rows={foundRows}
        onCellChange={(rowId, columnId, value) => commands.setValue(rowId, columnId, value)}
        onChoiceCreate={(rowId, columnId, choice) => commands.createChoice(rowId, columnId, choice)}
        onAddRow={isFiltered ? undefined : () => commands.addRecord(databaseId)}
        onAddColumn={() => setEditedColumn("new")}
        columnMenu={columnMenu}
        rowMenu={({ id }) => [
          { label: t("database.deleteRow"), icon: Trash2, tone: "error", onSelect: () => commands.deleteRecord(id) },
        ]}
      />
      {editedColumn && (
        <ColumnDialog
          column={editedColumn === "new" ? undefined : editedColumn}
          onSave={saveColumn}
          onClose={() => setEditedColumn(undefined)}
        />
      )}
    </Box>
  );
}
