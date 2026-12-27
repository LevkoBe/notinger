import { C7OneProvider, ToastProvider } from "@levkobe/c7one-dev";
import { IndexedDbSource } from "@levkobe/c7one-dev/data";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openNotebook } from "../../__tests__/testNotebook";
import { App } from "../../App";
import { useNotebookCommands, type NotebookCommands } from "../../commands/commands";
import { DataProvider } from "../../data/data";
import { translators } from "../../i18n/i18n";

class IdleResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

let commands: NotebookCommands;
let ids: { graphs: string; trees: string; avl: string; loose: string };

function CommandsProbe() {
  commands = useNotebookCommands();
  return null;
}

async function saveNestedNotes(databaseName: string) {
  const notebook = await openNotebook(databaseName);
  const create = (text: string, x: number) =>
    notebook.perform((opened) => opened.commands.create(undefined, { x, y: 0 }, text));
  const wrapAs = (summary: string, ...noteIds: string[]) =>
    notebook.perform((opened) => {
      const ideaId = opened.commands.wrap(noteIds);
      opened.commands.edit(ideaId, summary);
      return ideaId;
    });
  const avl = create("AVL keeps its balance", 0);
  const trees = wrapAs("Trees", avl);
  const graphs = wrapAs("Graphs", trees);
  const loose = create("Work-life balance", 900);
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  notebook.close();
  return { graphs, trees, avl, loose };
}

beforeEach(async () => {
  vi.stubGlobal("ResizeObserver", IdleResizeObserver);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  localStorage.clear();
  location.hash = "";
  const databaseName = crypto.randomUUID();
  ids = await saveNestedNotes(databaseName);
  render(
    <C7OneProvider defaultLocale="en" translators={translators}>
      <ToastProvider>
        <DataProvider source={new IndexedDbSource(databaseName)}>
          <App />
          <CommandsProbe />
        </DataProvider>
      </ToastProvider>
    </C7OneProvider>,
  );
  await waitFor(() => expect(document.querySelector("[data-c7-whiteboard]")).not.toBeNull());
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const field = () => screen.getByRole("textbox", { name: "Find" });
const bar = () => within(screen.getByRole("search"));
const status = () => bar().getByRole("status").textContent;
const whiteboardCount = () => document.querySelectorAll("[data-c7-whiteboard]").length;
const selectedIds = () =>
  [...document.querySelectorAll("[data-c7-selected]")].map((item) => item.getAttribute("data-c7-whiteboard-item"));

function find(text: string) {
  fireEvent.keyDown(document.body, { key: "f", code: "KeyF", ctrlKey: true });
  fireEvent.change(field(), { target: { value: text } });
}

describe("Find", () => {
  it("lists matches at every depth with their paths, and opens nothing by itself", () => {
    find("BALANCE");
    expect(status()).toBe("2 matches");
    expect(bar().getByText("AVL keeps its balance").closest("button")!.textContent).toContain("Graphs › Trees");
    expect(bar().getByText("Work-life balance").closest("button")!.textContent).toBe("Work-life balance");
    expect(whiteboardCount()).toBe(1);
  });

  it("opens both ideas on the way to a match two ideas deep, and closing the bar keeps it all", async () => {
    find("avl");
    fireEvent.keyDown(field(), { key: "Enter" });
    await waitFor(() => expect(whiteboardCount()).toBe(3));
    await waitFor(() => expect(selectedIds()).toEqual([ids.avl]));
    expect(status()).toBe("1 of 1");
    fireEvent.keyDown(field(), { key: "Escape" });
    expect(screen.queryByRole("search")).toBeNull();
    expect(whiteboardCount()).toBe(3);
    expect(selectedIds()).toEqual([ids.avl]);
  });

  it("goes to a clicked match", async () => {
    find("balance");
    fireEvent.click(bar().getByText("Work-life balance").closest("button")!);
    await waitFor(() => expect(selectedIds()).toEqual([ids.loose]));
    expect(whiteboardCount()).toBe(1);
    expect(status()).toBe("2 of 2");
  });

  it("follows edits made while it is open", async () => {
    find("balance");
    act(() => commands.edit(ids.loose, "Rest"));
    await waitFor(() => expect(status()).toBe("1 match"));
    act(() => commands.edit(ids.trees, "Balanced trees"));
    await waitFor(() => expect(status()).toBe("2 matches"));
    expect(bar().getByText("AVL keeps its balance").closest("button")!.textContent).toContain("Graphs › Balanced trees");
  });

  it("keeps the text when an idea is entered, and searches from there", async () => {
    find("balance");
    act(() => {
      location.hash = `#/${ids.graphs}`;
    });
    await waitFor(() => expect(status()).toBe("1 match"));
    expect((field() as HTMLInputElement).value).toBe("balance");
    expect(bar().getByText("AVL keeps its balance").closest("button")!.textContent).toMatch(/balanceTrees$/);
  });
});
