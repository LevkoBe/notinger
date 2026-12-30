import type { Row } from "@levkobe/c7one-dev/data";
import type { View } from "../../data/data";
import type { OpenDatabase } from "./useDatabase";

export interface ViewOfRowsProps {
  database: OpenDatabase;
  view: View;
  rows: readonly Row[];
  hiddenRowCount: number;
  isSearching: boolean;
}

export function isSortedView({ arrangement: { sort } }: View, { columns }: OpenDatabase): boolean {
  return sort !== undefined && columns.some(({ id }) => id === sort.columnId);
}
