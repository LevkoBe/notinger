import type { ReactNode } from "react";
import { createData, IndexedDbSource } from "@levkobe/c7one-dev/data";
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { openNotebook } from "../../__tests__/testNotebook";
import type { NotebookTables } from "../data";
import { backupAtVersion1, schemaAtVersion1 } from "./notebookAtVersion1";
import { backupAtVersion2, schemaAtVersion2 } from "./notebookAtVersion2";
import { backupWithBoards, schemaWithBoards } from "./notebookWithBoards";
import { backupWithColumnTypes, schemaWithColumnTypes } from "./notebookWithColumnTypes";
import { backupWithNameSharing, schemaWithNameSharing } from "./notebookWithNameSharing";
import { backupWithReferences, schemaWithReferences } from "./notebookWithReferences";
import { backupWithViews, schemaWithViews } from "./notebookWithViews";

type TableName = keyof NotebookTables;
type Backup = Partial<Record<TableName, { version: number; data: readonly unknown[] }>>;

interface OlderNotebook {
  name: string;
  schema: Parameters<typeof createData>[0];
  backup: Backup;
}

const olderNotebooks: OlderNotebook[] = [
  { name: "version 1", schema: schemaAtVersion1, backup: backupAtVersion1 },
  { name: "version 2, with a database", schema: schemaAtVersion2, backup: backupAtVersion2 },
  { name: "version 2, with a reference column and no views", schema: schemaWithReferences, backup: backupWithReferences },
  { name: "version 2, with views and no order of rows", schema: schemaWithViews, backup: backupWithViews },
  { name: "version 2, with a board and an order of rows", schema: schemaWithBoards, backup: backupWithBoards },
  { name: "version 3, with tags, times and durations", schema: schemaWithColumnTypes, backup: backupWithColumnTypes },
  { name: "version 3, with shared names and no column widths", schema: schemaWithNameSharing, backup: backupWithNameSharing },
];

async function storeNotebook(databaseName: string, { schema, backup }: OlderNotebook) {
  const { DataProvider, useBackup, useIsLoaded, useDataStatus } = createData(schema);
  const source = new IndexedDbSource(databaseName);
  const wrapper = ({ children }: { children: ReactNode }) => <DataProvider source={source}>{children}</DataProvider>;
  const { result, unmount } = renderHook(
    () => ({ backup: useBackup(), isLoaded: useIsLoaded(), status: useDataStatus() }),
    { wrapper },
  );
  await waitFor(() => expect(result.current.isLoaded).toBe(true));
  act(() => expect(result.current.backup.restoreBackup(backup)).toBe(true));
  await waitFor(() => expect(result.current.status).toBe("ready"));
  unmount();
}

function expectEverythingFrom(backup: Backup, tables: Omit<NotebookTables, "notebook">) {
  const tableNames = ["notes", "links", "columns", "records", "views"] as const;
  for (const name of tableNames) expect(tables[name]).toEqual(backup[name]?.data ?? []);
}

describe.each(olderNotebooks)("a notebook at $name", (older) => {
  it("is read from an exported file", async () => {
    const notebook = await openNotebook();
    expectEverythingFrom(older.backup, notebook.current().backup.rowsOfBackup(older.backup)!);
  });

  it("opens from the browser's storage", async () => {
    await storeNotebook(older.name, older);
    const notebook = await openNotebook(older.name);
    expectEverythingFrom(older.backup, notebook.current());
  });
});
