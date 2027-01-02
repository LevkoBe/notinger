import { beforeEach, describe, expect, it } from "vitest";
import { byId, openNotebook } from "../../__tests__/testNotebook";
import { copiedClippingOf, columnsOf, matchesIn, recordTextByDatabaseOf } from "../../derived/derived";

let notebook: Awaited<ReturnType<typeof openNotebook>>;
let databaseId: string;

const columns = () => columnsOf(databaseId, notebook.current().columns);
const columnNamed = (name: string) => columns().find((column) => column.name === name)!;
const records = () => notebook.current().records;
const undo = () => notebook.perform(({ history }) => history.undo());
const tables = () => {
  const { notes, links, columns: allColumns, records: allRecords } = notebook.current();
  return { notes: byId(notes), links: byId(links), columns: byId(allColumns), records: byId(allRecords) };
};

beforeEach(async () => {
  notebook = await openNotebook();
  databaseId = notebook.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  notebook.perform(({ commands }) => commands.edit(databaseId, "Expenses"));
  notebook.perform(({ databaseCommands }) => databaseCommands.addColumn(databaseId, { name: "Amount", kind: "number" }));
  notebook.perform(({ databaseCommands }) => databaseCommands.addColumn(databaseId, { name: "Kind", kind: "choice", choices: ["food"] }));
  notebook.perform(({ databaseCommands }) => databaseCommands.setValue(records()[0].id, columnNamed("What").id, "Milk | bread"));
  notebook.perform(({ databaseCommands }) => databaseCommands.setValue(records()[0].id, columnNamed("Amount").id, 40));
});

describe("a database", () => {
  it("starts with one text column and one empty row, in one undo step", async () => {
    const fresh = await openNotebook();
    fresh.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
    expect(fresh.current().columns.map(({ name, kind }) => [name, kind])).toEqual([["What", "text"]]);
    expect(fresh.current().records.map(({ valueByColumnId }) => valueByColumnId)).toEqual([{}]);
    fresh.perform(({ history }) => history.undo());
    expect([fresh.current().notes, fresh.current().columns, fresh.current().records]).toEqual([[], [], []]);
  });

  it("empties one cell without touching the others", () => {
    notebook.perform(({ databaseCommands }) => databaseCommands.setValue(records()[0].id, columnNamed("Amount").id, undefined));
    expect(records()[0].valueByColumnId).toEqual({ [columnNamed("What").id]: "Milk | bread" });
  });

  it("adds a new choice to the column and the cell in one undo step", () => {
    const before = tables();
    const { id } = columnNamed("Kind");
    notebook.perform(({ databaseCommands }) => databaseCommands.createOption(records()[0].id, id, "travel"));
    expect(columnNamed("Kind").choices).toEqual(["food", "travel"]);
    expect(records()[0].valueByColumnId[id]).toBe("travel");
    undo();
    expect(tables()).toEqual(before);
  });

  it("keeps the values when a column gets another name and type", () => {
    const { id } = columnNamed("Amount");
    notebook.perform(({ databaseCommands }) => databaseCommands.changeColumn(id, { name: "Price", kind: "date", choices: undefined }));
    expect(columnNamed("Price").kind).toBe("date");
    expect(records()[0].valueByColumnId[id]).toBe(40);
  });

  it("swaps two columns", () => {
    notebook.perform(({ databaseCommands }) => databaseCommands.swapColumns(columnNamed("Amount"), columnNamed("What")));
    expect(columns().map(({ name }) => name)).toEqual(["Amount", "What", "Kind"]);
  });

  it("deletes a column with its values, and undo brings both back", () => {
    const before = tables();
    const amount = columnNamed("Amount");
    notebook.perform(({ databaseCommands }) => databaseCommands.deleteColumn(amount));
    expect(columnNamed("Amount")).toBeUndefined();
    expect(records()[0].valueByColumnId).not.toHaveProperty(amount.id);
    undo();
    expect(tables()).toEqual(before);
  });

  it("leaves nothing behind when its idea is deleted, and returns whole on undo", () => {
    const idea = notebook.perform(({ commands }) => commands.wrap([databaseId]));
    const before = tables();
    notebook.perform(({ commands }) => commands.delete({ noteIds: [idea] }));
    expect(tables()).toEqual({ notes: [], links: [], columns: [], records: [] });
    undo();
    expect(tables()).toEqual(before);
  });

  it("is copied with its own columns and rows", () => {
    const clipping = copiedClippingOf([databaseId], notebook.current(), "en");
    const [copyId] = notebook.perform(({ commands }) => commands.paste(undefined, clipping, { x: 900, y: 0 }));
    const copiedColumns = columnsOf(copyId, notebook.current().columns);
    const [copiedRecord] = records().filter((record) => record.databaseId === copyId);
    expect(copiedColumns.map(({ name }) => name)).toEqual(["What", "Amount", "Kind"]);
    expect(copiedColumns.map(({ id }) => copiedRecord.valueByColumnId[id])).toEqual(["Milk | bread", 40, undefined]);
    expect(columns().map(({ id }) => id)).not.toContain(copiedColumns[0].id);
  });

  it("is copied to other programs as a markdown table", () => {
    expect(copiedClippingOf([databaseId], notebook.current(), "en").markdown).toBe(
      "# Expenses\n\n| What | Amount | Kind |\n| --- | --- | --- |\n| Milk \\| bread | 40 |  |",
    );
  });

  it("is found by the text in its rows", () => {
    const { notes, columns: allColumns, records: allRecords } = notebook.current();
    const searched = { notes, recordTextByDatabase: recordTextByDatabaseOf(allColumns, allRecords, "en") };
    expect(matchesIn(undefined, searched, /bread/gu).map(({ note }) => note.id)).toEqual([databaseId]);
    expect(matchesIn(undefined, searched, /butter/gu)).toEqual([]);
  });

  it("survives export and import", async () => {
    const file: unknown = JSON.parse(JSON.stringify(notebook.current().backup.readBackup()));
    const copy = await openNotebook();
    copy.perform(({ commands, backup }) => commands.importInto(undefined, "file", backup.rowsOfBackup(file)!));
    const copied = copy.current().notes.find(({ kind }) => kind === "database")!;
    const [amount] = columnsOf(copied.id, copy.current().columns).filter(({ name }) => name === "Amount");
    expect(copy.current().records[0].valueByColumnId[amount.id]).toBe(40);
  });
});
