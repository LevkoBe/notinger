import type { ReactNode } from "react";
import { createData, IndexedDbSource } from "@levkobe/c7one-dev/data";
import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { openNotebook } from "../../__tests__/testNotebook";
import { backupAtVersion1, schemaAtVersion1 } from "./notebookAtVersion1";

async function storeNotebookAtVersion1(databaseName: string) {
  const { DataProvider, useBackup, useIsLoaded, useDataStatus } = createData(schemaAtVersion1);
  const source = new IndexedDbSource(databaseName);
  const wrapper = ({ children }: { children: ReactNode }) => <DataProvider source={source}>{children}</DataProvider>;
  const { result, unmount } = renderHook(
    () => ({ backup: useBackup(), isLoaded: useIsLoaded(), status: useDataStatus() }),
    { wrapper },
  );
  await waitFor(() => expect(result.current.isLoaded).toBe(true));
  act(() => expect(result.current.backup.restoreBackup(backupAtVersion1)).toBe(true));
  await waitFor(() => expect(result.current.status).toBe("ready"));
  unmount();
}

function expectEverythingFromVersion1({ notes, links }: { notes: readonly unknown[]; links: readonly unknown[] }) {
  expect(notes).toEqual(backupAtVersion1.notes.data);
  expect(links).toEqual(backupAtVersion1.links.data);
}

it("reads a file exported at version 1", async () => {
  const notebook = await openNotebook();
  expectEverythingFromVersion1(notebook.current().backup.rowsOfBackup(backupAtVersion1)!);
});

it("opens notes stored in the browser at version 1", async () => {
  await storeNotebookAtVersion1("stored at version 1");
  const notebook = await openNotebook("stored at version 1");
  expectEverythingFromVersion1(notebook.current());
});
