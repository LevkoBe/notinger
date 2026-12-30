import { useMemo } from "react";
import { useHistory, useReadEveryTable, useTable } from "../data/data";
import { NotebookCommands } from "./NotebookCommands";

export function useNotebookCommands(): NotebookCommands {
  const readTables = useReadEveryTable();
  const notebookTable = useTable("notebook");
  const noteTable = useTable("notes");
  const linkTable = useTable("links");
  const columnTable = useTable("columns");
  const recordTable = useTable("records");
  const viewTable = useTable("views");
  const { inOneStep } = useHistory();
  return useMemo(
    () => new NotebookCommands({ readTables, notebookTable, noteTable, linkTable, columnTable, recordTable, viewTable, inOneStep }),
    [readTables, notebookTable, noteTable, linkTable, columnTable, recordTable, viewTable, inOneStep],
  );
}
