import type { RowArrangement } from "@levkobe/c7one-dev/data";
import { beforeEach, describe, expect, it } from "vitest";
import { byId, openNotebook } from "../../__tests__/testNotebook";
import { clippingOf, columnsOf, viewsOf } from "../../derived/derived";

let notebook: Awaited<ReturnType<typeof openNotebook>>;
let databaseId: string;
let bigFirst: RowArrangement;

const views = () => viewsOf(databaseId, notebook.current().views);
const names = () => views().map(({ name }) => name);
const undo = () => notebook.perform(({ history }) => history.undo());
const addView = (name: string) => notebook.perform(({ viewCommands }) => viewCommands.addView(databaseId, name));
const tables = () => {
  const { notes, columns, records, views: allViews } = notebook.current();
  return [notes, columns, records, allViews].map((rows) => byId<{ id: string }>(rows));
};

function expectOneUndoStep(change: () => void) {
  const before = tables();
  change();
  expect(tables()).not.toEqual(before);
  undo();
  expect(tables()).toEqual(before);
}

beforeEach(async () => {
  notebook = await openNotebook();
  databaseId = notebook.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  const [{ id: columnId }] = columnsOf(databaseId, notebook.current().columns);
  bigFirst = {
    sort: { columnId, direction: "desc" },
    filterByColumnId: { [columnId]: { type: "contains", text: "m" }, deletedColumn: { type: "is", value: true } },
  };
});

describe("the views of a database", () => {
  it("start with one unnamed view that isn't stored", () => {
    expect(names()).toEqual([undefined]);
    expect(notebook.current().views).toEqual([]);
  });

  it("store the first view with its first arrangement, and keep it the same view", () => {
    const [view] = views();
    expectOneUndoStep(() => notebook.perform(({ viewCommands }) => viewCommands.changeArrangement(view, bigFirst)));
    notebook.perform(({ viewCommands }) => viewCommands.changeArrangement(view, bigFirst));
    expect(views()).toEqual([{ ...view, arrangement: bigFirst }]);
  });

  it("keep the first view when a second one is added", () => {
    expectOneUndoStep(() => addView("Unpaid"));
    addView("Unpaid");
    addView("This month");
    expect(names()).toEqual([undefined, "Unpaid", "This month"]);
  });

  it("are renamed, moved and deleted, each in one undo step", () => {
    addView("Unpaid");
    const [first, second] = views();
    expectOneUndoStep(() => notebook.perform(({ viewCommands }) => viewCommands.renameView(first, "All")));
    expectOneUndoStep(() => notebook.perform(({ viewCommands }) => viewCommands.swapViews(first, second)));
    expectOneUndoStep(() => notebook.perform(({ viewCommands }) => viewCommands.deleteView(first.id)));
    notebook.perform(({ viewCommands }) => viewCommands.swapViews(first, second));
    expect(names()).toEqual(["Unpaid", undefined]);
    notebook.perform(({ viewCommands }) => viewCommands.deleteView(first.id));
    expect(names()).toEqual(["Unpaid"]);
  });

  it("leave with their database, and return on undo", () => {
    addView("Unpaid");
    const before = tables();
    notebook.perform(({ commands }) => commands.delete({ noteIds: [databaseId] }));
    expect(notebook.current().views).toEqual([]);
    undo();
    expect(tables()).toEqual(before);
  });

  it("are copied with the database and arrange the copy's own columns", () => {
    const [view] = views();
    notebook.perform(({ viewCommands }) => viewCommands.changeArrangement(view, bigFirst));
    const clipping = clippingOf([databaseId], notebook.current());
    const [copyId] = notebook.perform(({ commands }) => commands.paste(undefined, clipping, { x: 900, y: 0 }));
    const [{ id: copiedColumnId }] = columnsOf(copyId, notebook.current().columns);
    const [copiedView] = viewsOf(copyId, notebook.current().views);
    expect(copiedView.id).not.toBe(view.id);
    expect(copiedView.arrangement).toEqual({
      sort: { columnId: copiedColumnId, direction: "desc" },
      filterByColumnId: { [copiedColumnId]: { type: "contains", text: "m" } },
    });
    expect(views()[0].arrangement).toEqual(bigFirst);
  });

  it("survive export and import", async () => {
    addView("Unpaid");
    const file: unknown = JSON.parse(JSON.stringify(notebook.current().backup.readBackup()));
    const other = await openNotebook();
    other.perform(({ commands, backup }) => commands.importInto(undefined, "file", backup.rowsOfBackup(file)!));
    const imported = other.current().notes.find(({ kind }) => kind === "database")!;
    expect(viewsOf(imported.id, other.current().views).map(({ name }) => name)).toEqual([undefined, "Unpaid"]);
  });
});
