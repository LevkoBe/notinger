import { useMemo } from "react";
import { useHistory, useReadEveryTable, useTable } from "../data/data";
import { NotebookCommands } from "./NotebookCommands";

export function useNotebookCommands(): NotebookCommands {
  const readTables = useReadEveryTable();
  const noteTable = useTable("notes");
  const linkTable = useTable("links");
  const { inOneStep } = useHistory();
  return useMemo(
    () => new NotebookCommands({ readTables, noteTable, linkTable, inOneStep }),
    [readTables, noteTable, linkTable, inOneStep],
  );
}
