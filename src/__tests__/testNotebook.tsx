import "fake-indexeddb/auto";
import type { ReactNode } from "react";
import { IndexedDbSource } from "@levkobe/c7one-dev/data";
import { act, renderHook, waitFor } from "@testing-library/react";
import { expect } from "vitest";
import { useDatabaseCommands, useNotebookCommands, useViewCommands } from "../commands/commands";
import { DataProvider, useBackup, useDataStatus, useHistory, useIsLoaded, useRows, useTable } from "../data/data";

function useNotebook() {
  return {
    notebook: useRows("notebook"),
    notes: useRows("notes"),
    links: useRows("links"),
    columns: useRows("columns"),
    records: useRows("records"),
    views: useRows("views"),
    noteTable: useTable("notes"),
    linkTable: useTable("links"),
    history: useHistory(),
    backup: useBackup(),
    commands: useNotebookCommands(),
    databaseCommands: useDatabaseCommands(),
    viewCommands: useViewCommands(),
    status: useDataStatus(),
    isLoaded: useIsLoaded(),
  };
}

type Notebook = ReturnType<typeof useNotebook>;

export async function openNotebook(databaseName: string = crypto.randomUUID()) {
  const source = new IndexedDbSource(databaseName);
  const wrapper = ({ children }: { children: ReactNode }) => <DataProvider source={source}>{children}</DataProvider>;
  const { result, unmount } = renderHook(useNotebook, { wrapper });
  await waitFor(() => expect(result.current.isLoaded).toBe(true));
  return {
    current: () => result.current,
    perform: <Result,>(run: (notebook: Notebook) => Result): Result => {
      let returned: Result;
      act(() => {
        returned = run(result.current);
      });
      return returned!;
    },
    noteById: (id: string) => result.current.notes.find((note) => note.id === id)!,
    close: unmount,
  };
}

export function byId<Row extends { id: string }>(rows: readonly Row[]): Row[] {
  return [...rows].sort((row, otherRow) => row.id.localeCompare(otherRow.id));
}
