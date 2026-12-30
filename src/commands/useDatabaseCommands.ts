import { useMemo } from "react";
import { useHistory, useReadEveryTable, useTable } from "../data/data";
import { DatabaseCommands } from "./DatabaseCommands";

export function useDatabaseCommands(): DatabaseCommands {
  const readTables = useReadEveryTable();
  const columnTable = useTable("columns");
  const recordTable = useTable("records");
  const { inOneStep } = useHistory();
  return useMemo(
    () => new DatabaseCommands({ readTables, columnTable, recordTable, inOneStep }),
    [readTables, columnTable, recordTable, inOneStep],
  );
}
