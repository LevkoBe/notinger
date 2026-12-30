import { useMemo } from "react";
import { useHistory, useReadEveryTable, useTable } from "../data/data";
import { DatabaseCommands } from "./DatabaseCommands";

export function useDatabaseCommands(): DatabaseCommands {
  const readTables = useReadEveryTable();
  const noteTable = useTable("notes");
  const columnTable = useTable("columns");
  const recordTable = useTable("records");
  const { inOneStep } = useHistory();
  return useMemo(
    () => new DatabaseCommands({ readTables, noteTable, columnTable, recordTable, inOneStep }),
    [readTables, noteTable, columnTable, recordTable, inOneStep],
  );
}
