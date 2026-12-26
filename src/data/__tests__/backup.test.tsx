import "fake-indexeddb/auto";
import type { ReactNode } from "react";
import { IndexedDbSource } from "@levkobe/c7one-dev/data";
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DataProvider, useBackup, useDataStatus, useHistory, useIsLoaded, useRows, useTable } from "../data";

async function openNotebook(databaseName: string) {
  const source = new IndexedDbSource(databaseName);
  const wrapper = ({ children }: { children: ReactNode }) => <DataProvider source={source}>{children}</DataProvider>;
  const { result, unmount } = renderHook(
    () => ({
      notes: useRows("notes"),
      links: useRows("links"),
      noteTable: useTable("notes"),
      linkTable: useTable("links"),
      history: useHistory(),
      backup: useBackup(),
      status: useDataStatus(),
      isLoaded: useIsLoaded(),
    }),
    { wrapper },
  );
  await waitFor(() => expect(result.current.isLoaded).toBe(true));
  return { current: () => result.current, close: unmount };
}

async function openNotebookWithLinkedIdea(databaseName: string) {
  const notebook = await openNotebook(databaseName);
  act(() => {
    const { history, noteTable, linkTable } = notebook.current();
    history.inOneStep(() => {
      const idea = noteTable.insert({ kind: "idea", text: "Trees", x: 10, y: -20 });
      const inside = noteTable.insert({ kind: "note", text: "AVL **balances**", parentId: idea.id, x: 0, y: 0, width: 240 });
      const outside = noteTable.insert({ kind: "note", text: "Graphs", x: 400, y: 0 });
      linkTable.insert({ fromId: inside.id, toId: outside.id, label: "is a" });
    });
  });
  return notebook;
}

function fileContentOf(notebook: Awaited<ReturnType<typeof openNotebook>>): unknown {
  return JSON.parse(JSON.stringify(notebook.current().backup.readBackup()));
}

describe("backup", () => {
  it("restores into an empty database with ids, parents and links intact, and keeps them there", async () => {
    const original = await openNotebookWithLinkedIdea("original");
    const { notes, links } = original.current();
    const copy = await openNotebook("copy");
    expect(copy.current().notes).toEqual([]);

    act(() => expect(copy.current().backup.restoreBackup(fileContentOf(original))).toBe(true));
    await waitFor(() => expect(copy.current().status).toBe("ready"));
    copy.close();

    const reopenedCopy = await openNotebook("copy");
    expect(reopenedCopy.current().notes).toEqual(notes);
    expect(reopenedCopy.current().links).toEqual(links);
  });

  it("replaces what was there, and one undo brings it back", async () => {
    const emptyBackup = fileContentOf(await openNotebook("empty"));
    const notebook = await openNotebookWithLinkedIdea("replaced");
    const { notes, links } = notebook.current();
    act(() => void notebook.current().backup.restoreBackup(emptyBackup));
    expect([notebook.current().notes, notebook.current().links]).toEqual([[], []]);
    act(() => notebook.current().history.undo());
    expect([notebook.current().notes, notebook.current().links]).toEqual([notes, links]);
  });
});
