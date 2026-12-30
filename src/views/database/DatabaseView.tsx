import { useMemo, useState } from "react";
import { Box, FindBar, useShortcuts, type Entries } from "@levkobe/c7one-dev";
import { EditableTable, useArrangedRows, type Row } from "@levkobe/c7one-dev/data";
import { ArrowLeft, ArrowRight, Maximize2, Pencil, Trash2 } from "lucide-react";
import { useDatabaseCommands, useViewCommands, type ColumnSettings, type DatabaseCommands } from "../../commands/commands";
import { useRows, type Column } from "../../data/data";
import { hasNonEmptyMatch, recordText } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import type { FindOpening } from "../find/find";
import { useNoteTitle } from "../useNoteTitle";
import { ColumnDialog } from "./ColumnDialog";
import { useDatabase, type OpenDatabase } from "./useDatabase";
import { useOpenView } from "./useOpenView";
import { ViewTabs } from "./ViewTabs";

interface DatabaseViewProps extends FindOpening {
  databaseId: string;
  onLeave: () => void;
  onEnter: (databaseId: string) => void;
}

function useFoundRows(database: OpenDatabase, arrangedRows: readonly Row[], isFindOpen: boolean) {
  const { columns, records, labelByRecordId } = database;
  const [pattern, setPattern] = useState<RegExp | null>(null);
  const activePattern = isFindOpen ? pattern : null;
  const foundRows = useMemo(() => {
    if (!activePattern) return arrangedRows;
    const foundRecords = records.filter((record) => hasNonEmptyMatch(recordText(record, columns, labelByRecordId), activePattern));
    const foundIds = new Set(foundRecords.map(({ id }) => id));
    return arrangedRows.filter(({ id }) => foundIds.has(id));
  }, [activePattern, arrangedRows, records, columns, labelByRecordId]);
  return { foundRows, isSearching: activePattern !== null, setPattern };
}

interface ColumnMenuOptions {
  columns: readonly Column[];
  commands: DatabaseCommands;
  onEdit: (column: Column) => void;
  onEnter: (databaseId: string) => void;
}

function useColumnMenu({ columns, commands, onEdit, onEnter }: ColumnMenuOptions) {
  const { t } = useI18n();
  const notes = useRows("notes");
  const noteTitle = useNoteTitle();
  const referencedDatabaseEntries = ({ referencedDatabaseId }: Column): Entries => {
    const database = notes.find((note) => note.id === referencedDatabaseId);
    if (!database) return [];
    const label = t("column.openReferenced", { name: noteTitle(database) });
    return [{ label, icon: Maximize2, onSelect: () => onEnter(database.id) }];
  };
  return ({ id }: { id: string }): Entries => {
    const index = columns.findIndex((column) => column.id === id);
    const column = columns[index];
    const swapWith = (neighbour: Column | undefined) => ({
      disabled: neighbour === undefined,
      onSelect: () => neighbour && commands.swapColumns(column, neighbour),
    });
    return [
      { label: t("column.edit"), icon: Pencil, onSelect: () => onEdit(column) },
      { label: t("order.moveLeft"), icon: ArrowLeft, ...swapWith(columns[index - 1]) },
      { label: t("order.moveRight"), icon: ArrowRight, ...swapWith(columns[index + 1]) },
      ...referencedDatabaseEntries(column),
      "-",
      { label: t("column.delete"), icon: Trash2, tone: "error", onSelect: () => commands.deleteColumn(column) },
    ];
  };
}

export function DatabaseView({ databaseId, onLeave, onEnter, isFindOpen, onFindOpenChange }: DatabaseViewProps) {
  const { t } = useI18n();
  const commands = useDatabaseCommands();
  const viewCommands = useViewCommands();
  const database = useDatabase(databaseId);
  const { columns, editableColumns, editableRows, views } = database;
  const { openView, open } = useOpenView(databaseId, views);
  const { arrangement } = openView;
  const { shownRows, hiddenRowCount } = useArrangedRows({ columns: editableColumns, rows: editableRows, arrangement });
  const { foundRows, isSearching, setPattern } = useFoundRows(database, shownRows, isFindOpen);
  const [editedColumn, setEditedColumn] = useState<Column | "new">();
  const columnMenu = useColumnMenu({ columns, commands, onEdit: setEditedColumn, onEnter });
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
      <ViewTabs views={views} openView={openView} onOpen={open} />
      <EditableTable
        columns={editableColumns}
        rows={foundRows}
        arrangement={arrangement}
        onArrangementChange={(changed) => viewCommands.changeArrangement(openView, changed)}
        hiddenRowCount={hiddenRowCount}
        onCellChange={(rowId, columnId, value) => commands.setValue(rowId, columnId, value)}
        onOptionCreate={(rowId, columnId, label) => commands.createOption(rowId, columnId, label)}
        onAddRow={isSearching ? undefined : () => commands.addRecord(databaseId)}
        onAddColumn={() => setEditedColumn("new")}
        columnMenu={columnMenu}
        rowMenu={({ id }) => [
          { label: t("database.deleteRow"), icon: Trash2, tone: "error", onSelect: () => commands.deleteRecord(id) },
        ]}
      />
      {editedColumn && (
        <ColumnDialog
          databaseId={databaseId}
          column={editedColumn === "new" ? undefined : editedColumn}
          onSave={saveColumn}
          onClose={() => setEditedColumn(undefined)}
        />
      )}
    </Box>
  );
}
