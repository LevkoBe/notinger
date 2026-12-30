import { useMemo } from "react";
import { useHistory, useReadEveryTable, useTable } from "../data/data";
import { useDatabaseCommands } from "./useDatabaseCommands";
import { ViewCommands } from "./ViewCommands";

export function useViewCommands(): ViewCommands {
  const readTables = useReadEveryTable();
  const noteTable = useTable("notes");
  const viewTable = useTable("views");
  const { inOneStep } = useHistory();
  const databaseCommands = useDatabaseCommands();
  return useMemo(() => {
    const addColumn = databaseCommands.addColumn.bind(databaseCommands);
    return new ViewCommands({ readTables, noteTable, viewTable, inOneStep, addColumn });
  }, [readTables, noteTable, viewTable, inOneStep, databaseCommands]);
}
