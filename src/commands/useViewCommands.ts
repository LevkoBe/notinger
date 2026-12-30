import { useMemo } from "react";
import { useHistory, useReadEveryTable, useTable } from "../data/data";
import { ViewCommands } from "./ViewCommands";

export function useViewCommands(): ViewCommands {
  const readTables = useReadEveryTable();
  const viewTable = useTable("views");
  const { inOneStep } = useHistory();
  return useMemo(() => new ViewCommands({ readTables, viewTable, inOneStep }), [readTables, viewTable, inOneStep]);
}
