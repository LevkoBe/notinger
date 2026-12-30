import { useMemo } from "react";
import { useHistory, useReadEveryTable, useTable } from "../data/data";
import { NotebookCommands } from "./NotebookCommands";

export function useNotebookCommands(): NotebookCommands {
  const readTables = useReadEveryTable();
  const noteTable = useTable("notes");
  const linkTable = useTable("links");
  const columnTable = useTable("columns");
  const recordTable = useTable("records");
  const { inOneStep } = useHistory();
  return useMemo(
    () => new NotebookCommands({ readTables, noteTable, linkTable, columnTable, recordTable, inOneStep }),
    [readTables, noteTable, linkTable, columnTable, recordTable, inOneStep],
  );
}
