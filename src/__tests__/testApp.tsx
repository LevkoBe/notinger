import "fake-indexeddb/auto";
import { C7OneProvider, ToastProvider } from "@levkobe/c7one-dev";
import { IndexedDbSource } from "@levkobe/c7one-dev/data";
import type { DriveBackup } from "@levkobe/c7one-dev/data-drive";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, vi } from "vitest";
import { App } from "../App";
import { useNotebookCommands, type NotebookCommands } from "../commands/commands";
import { DataProvider, useHistory, useRows, type Note } from "../data/data";
import { translators } from "../i18n/i18n";
import { loadMarkdownEditor } from "../views/views";

const measuredSize = 200;

class ResizeObserverReportingOnce {
  constructor(private readonly report: (entries: unknown[]) => void) {}
  observe(target: Element) {
    const size = { inlineSize: measuredSize, blockSize: measuredSize };
    const contentRect = { width: measuredSize, height: measuredSize };
    queueMicrotask(() => this.report([{ target, contentRect, borderBoxSize: [size], contentBoxSize: [size] }]));
  }
  unobserve() {}
  disconnect() {}
}

class UnscaledMatrix {
  readonly m22 = 1;
}

export async function imitateBrowser() {
  await loadMarkdownEditor();
  vi.stubGlobal("ResizeObserver", ResizeObserverReportingOnce);
  vi.stubGlobal("DOMMatrixReadOnly", UnscaledMatrix);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, value: measuredSize });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", { configurable: true, value: measuredSize });
  HTMLElement.prototype.scrollIntoView = () => {};
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
  localStorage.clear();
  location.hash = "";
}

export function stopImitatingBrowser() {
  cleanup();
  vi.unstubAllGlobals();
}

interface RunningNotebook {
  commands: NotebookCommands;
  notes: readonly Note[];
  history: ReturnType<typeof useHistory>;
}

export async function openApp(databaseName: string = crypto.randomUUID(), driveBackup?: DriveBackup) {
  let notebook: RunningNotebook;
  function NotebookProbe() {
    notebook = { commands: useNotebookCommands(), notes: useRows("notes"), history: useHistory() };
    return null;
  }
  const { unmount } = render(
    <C7OneProvider defaultLocale="en" translators={translators}>
      <ToastProvider>
        <DataProvider source={new IndexedDbSource(databaseName)}>
          <App driveBackup={driveBackup} />
          <NotebookProbe />
        </DataProvider>
      </ToastProvider>
    </C7OneProvider>,
  );
  await waitFor(() => expect(document.querySelector("[data-c7-whiteboard], [data-c7-md-document], [data-c7-editable-table]")).not.toBeNull());
  return {
    current: () => notebook,
    noteById: (id: string) => notebook.notes.find((note) => note.id === id),
    perform: <Result,>(run: (running: RunningNotebook) => Result): Result => {
      let returned: Result;
      act(() => {
        returned = run(notebook);
      });
      return returned!;
    },
    goTo: (path: string) =>
      act(async () => {
        location.hash = `#/${path}`;
        await new Promise((resolve) => window.addEventListener("hashchange", resolve, { once: true }));
      }),
    close: unmount,
  };
}

export const storageSettled = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)));

export const selectedIds = () =>
  [...document.querySelectorAll("[data-c7-selected]")].map((item) => item.getAttribute("data-c7-whiteboard-item"));

export const itemElement = (id: string) => document.querySelector<HTMLElement>(`[data-c7-whiteboard-item="${id}"]`)!;

export const editor = () => screen.findByRole("textbox", { name: /text/ });

export async function type(text: string) {
  const textbox = await editor();
  const clipboardData = { getData: (format: string) => (format === "text/plain" ? text : ""), types: ["text/plain"] };
  fireEvent.paste(textbox, { clipboardData });
}

export async function selectAllText() {
  fireEvent.keyDown(await editor(), { key: "a", code: "KeyA", keyCode: 65, ctrlKey: true });
}

export const press = (key: string, init: KeyboardEventInit = {}, target: Element = document.activeElement ?? document.body) =>
  fireEvent.keyDown(target, { key, ...init });
