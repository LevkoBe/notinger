import { useMemo, useState } from "react";
import { Body, Box, Button } from "@levkobe/c7one-dev";
import { ArrangementBar, RowCard, RowDialog } from "@levkobe/c7one-dev/data";
import { Board } from "@levkobe/c7one-dev/dnd";
import { Trash2 } from "lucide-react";
import { useDatabaseCommands, useViewCommands } from "../../commands/commands";
import type { Column } from "../../data/data";
import {
  boardCardsOf,
  boardColumnsOf,
  emptyBoardColumn,
  groupColumnOf,
  labelColumnOf,
  neighbourAt,
  type RowOnBoard,
} from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import { isSortedView, type ViewOfRowsProps } from "./viewOfRows";

interface DatabaseBoardProps extends ViewOfRowsProps {
  onEditView: () => void;
}

function UngroupedBoard({ onEditView }: Pick<DatabaseBoardProps, "onEditView">) {
  const { t } = useI18n();
  return (
    <Box width="fill" className="items-center gap-3 p-6">
      <Body muted>{t("view.noGroupColumn")}</Body>
      <Button onClick={onEditView}>{t("view.edit")}</Button>
    </Box>
  );
}

function GroupedBoard({ database, view, rows, hiddenRowCount, isSearching, groupColumn }: ViewOfRowsProps & { groupColumn: Column }) {
  const { t } = useI18n();
  const commands = useDatabaseCommands();
  const viewCommands = useViewCommands();
  const [openRowId, setOpenRowId] = useState<string>();
  const { columns, editableColumns, editableRows } = database;
  const nameColumnId = labelColumnOf(view.databaseId, columns)?.id;
  const cards = useMemo(() => boardCardsOf(rows, groupColumn), [rows, groupColumn]);
  const boardColumns = useMemo(() => boardColumnsOf(cards, groupColumn, t("view.emptyColumn")), [cards, groupColumn, t]);
  const hiddenColumnIds = useMemo(() => [groupColumn.id], [groupColumn.id]);
  const openRow = editableRows.find(({ id }) => id === openRowId);

  const moveCard = ({ id, column }: RowOnBoard, toColumn: string, toIndex: number) => {
    const neighbour = isSortedView(view, database) ? undefined : neighbourAt(cards, id, toColumn, toIndex);
    if (toColumn === column) {
      if (neighbour) commands.moveRecord(id, neighbour);
      return;
    }
    commands.placeCard(id, groupColumn.id, toColumn === emptyBoardColumn ? undefined : toColumn, neighbour);
  };
  const addCard = (toColumn: string, name: string) =>
    commands.addRecord(view.databaseId, {
      ...(nameColumnId && { [nameColumnId]: name }),
      ...(toColumn !== emptyBoardColumn && { [groupColumn.id]: toColumn }),
    });
  return (
    <>
      <ArrangementBar
        columns={editableColumns}
        arrangement={view.arrangement}
        onArrangementChange={(changed) => viewCommands.changeArrangement(view, changed)}
        hiddenRowCount={hiddenRowCount}
      />
      <Board
        items={cards}
        columns={boardColumns}
        renderCard={({ row }) => (
          <RowCard columns={editableColumns} row={row} titleColumnId={nameColumnId} hiddenColumnIds={hiddenColumnIds} />
        )}
        cardMenu={({ id }) => [
          { label: t("database.deleteRow"), icon: Trash2, tone: "error", onSelect: () => commands.deleteRecord(id) },
        ]}
        onMove={moveCard}
        onOpen={({ id }) => setOpenRowId(id)}
        onCreate={nameColumnId && !isSearching ? addCard : undefined}
      />
      {openRow && (
        <RowDialog
          title={String((nameColumnId && openRow[nameColumnId]) || t("database.untitledRow"))}
          columns={editableColumns}
          row={openRow}
          onCellChange={(rowId, columnId, value) => commands.setValue(rowId, columnId, value)}
          onOptionCreate={(rowId, columnId, label) => commands.createOption(rowId, columnId, label)}
          onClose={() => setOpenRowId(undefined)}
        />
      )}
    </>
  );
}

export function DatabaseBoard({ onEditView, ...viewOfRows }: DatabaseBoardProps) {
  const groupColumn = groupColumnOf(viewOfRows.view, viewOfRows.database.columns);
  if (!groupColumn) return <UngroupedBoard onEditView={onEditView} />;
  return <GroupedBoard {...viewOfRows} groupColumn={groupColumn} />;
}
