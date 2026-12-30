import { useMemo, useState } from "react";
import { Box, FindBar, useShortcuts } from "@levkobe/c7one-dev";
import { useArrangedRows, type Row } from "@levkobe/c7one-dev/data";
import { useViewCommands, type ViewSettings } from "../../commands/commands";
import { hasNonEmptyMatch, recordText } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import type { FindOpening } from "../find/find";
import { DatabaseBoard } from "./DatabaseBoard";
import { DatabaseTable } from "./DatabaseTable";
import { useDatabase, type OpenDatabase } from "./useDatabase";
import { useOpenView } from "./useOpenView";
import { ViewDialog } from "./ViewDialog";
import { ViewTabs } from "./ViewTabs";

interface DatabaseViewProps extends FindOpening {
  databaseId: string;
  onLeave: () => void;
  onEnter: (databaseId: string) => void;
}

function useFoundRows(database: OpenDatabase, arrangedRows: readonly Row[], isFindOpen: boolean) {
  const { locale } = useI18n();
  const { columns, records, labelByRecordId } = database;
  const [pattern, setPattern] = useState<RegExp | null>(null);
  const activePattern = isFindOpen ? pattern : null;
  const foundRows = useMemo(() => {
    if (!activePattern) return arrangedRows;
    const context = { labelByRecordId, locale };
    const foundRecords = records.filter((record) => hasNonEmptyMatch(recordText(record, columns, context), activePattern));
    const foundIds = new Set(foundRecords.map(({ id }) => id));
    return arrangedRows.filter(({ id }) => foundIds.has(id));
  }, [activePattern, arrangedRows, records, columns, labelByRecordId, locale]);
  return { foundRows, isSearching: activePattern !== null, setPattern };
}

export function DatabaseView({ databaseId, onLeave, onEnter, isFindOpen, onFindOpenChange }: DatabaseViewProps) {
  const { t } = useI18n();
  const viewCommands = useViewCommands();
  const database = useDatabase(databaseId);
  const { columns, editableColumns, editableRows, views } = database;
  const { openView, open } = useOpenView(databaseId, views);
  const { arrangement } = openView;
  const { shownRows, hiddenRowCount } = useArrangedRows({ columns: editableColumns, rows: editableRows, arrangement });
  const { foundRows, isSearching, setPattern } = useFoundRows(database, shownRows, isFindOpen);
  const [editedView, setEditedView] = useState<"new" | "open">();
  const editOpenView = () => setEditedView("open");
  useShortcuts([{ label: t("canvas.goUp"), shortcut: "Esc", onSelect: onLeave }]);

  const saveView = (settings: ViewSettings) => {
    if (editedView === "new") open(viewCommands.addView(databaseId, settings));
    else viewCommands.changeView(openView, settings);
  };
  const viewOfRows = { database, view: openView, rows: foundRows, hiddenRowCount, isSearching };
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
      <ViewTabs
        views={views}
        openView={openView}
        onOpen={open}
        onAdd={() => setEditedView("new")}
        onEdit={editOpenView}
      />
      {openView.kind === "board" ? (
        <DatabaseBoard {...viewOfRows} onEditView={editOpenView} />
      ) : (
        <DatabaseTable {...viewOfRows} onEnter={onEnter} />
      )}
      {editedView && (
        <ViewDialog
          columns={columns}
          view={editedView === "open" ? openView : undefined}
          onSave={saveView}
          onClose={() => setEditedView(undefined)}
        />
      )}
    </Box>
  );
}
