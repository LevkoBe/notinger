import type { Entries } from "@levkobe/c7one-dev";
import { ArrowLeft, ArrowRight, Maximize2, Pencil, Trash2 } from "lucide-react";
import type { DatabaseCommands } from "../../commands/commands";
import { useRows, type Column } from "../../data/data";
import { useI18n } from "../../i18n/i18n";
import { useNoteTitle } from "../useNoteTitle";

interface ColumnMenuOptions {
  columns: readonly Column[];
  commands: DatabaseCommands;
  onEdit: (column: Column) => void;
  onEnter: (databaseId: string) => void;
}

export function useColumnMenu({ columns, commands, onEdit, onEnter }: ColumnMenuOptions) {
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
