import { beforeEach, describe, expect, it } from "vitest";
import { byId, openNotebook } from "../../__tests__/testNotebook";
import {
  copiedClippingOf,
  columnsOf,
  labelByRecordIdOf,
  matchesIn,
  recordText,
  recordTextByDatabaseOf,
  referencedRecordsOf,
} from "../../derived/derived";

type OpenedNotebook = Awaited<ReturnType<typeof openNotebook>>;

let notebook: OpenedNotebook;
let expensesId: string;
let shopsId: string;

const columnNamed = (databaseId: string, name: string, { current } = notebook) =>
  columnsOf(databaseId, current().columns).find((column) => column.name === name)!;
const recordsOf = (databaseId: string, { current } = notebook) =>
  current().records.filter((record) => record.databaseId === databaseId);
const undo = () => notebook.perform(({ history }) => history.undo());
const tables = () => {
  const { notes, links, columns, records } = notebook.current();
  return { notes: byId(notes), links: byId(links), columns: byId(columns), records: byId(records) };
};

function setValue(databaseId: string, columnName: string, value: unknown) {
  const [record] = recordsOf(databaseId);
  const column = columnNamed(databaseId, columnName);
  notebook.perform(({ databaseCommands }) => databaseCommands.setValue(record.id, column.id, value));
}

function createShop(name: string) {
  const [expense] = recordsOf(expensesId);
  const shopColumn = columnNamed(expensesId, "Shop");
  notebook.perform(({ databaseCommands }) => databaseCommands.createOption(expense.id, shopColumn.id, name));
}

function shownText(databaseId: string, opened = notebook) {
  const { columns, records } = opened.current();
  const ownColumns = columnsOf(databaseId, columns);
  const labelByRecordId = labelByRecordIdOf(referencedRecordsOf(ownColumns, { columns, records }));
  return recordsOf(databaseId, opened).map((record) => recordText(record, ownColumns, { labelByRecordId, locale: "en" }));
}

function createDatabase(name: string, x: number) {
  const id = notebook.perform(({ commands }) => commands.createDatabase(undefined, { x, y: 0 }, "Name"));
  notebook.perform(({ commands }) => commands.edit(id, name));
  return id;
}

function copy(ids: string[]) {
  const clipping = copiedClippingOf(ids, notebook.current(), "en");
  const copyIds = notebook.perform(({ commands }) => commands.paste(undefined, clipping, { x: 2000, y: 0 }));
  const copyNamed = (name: string) => copyIds.find((id) => notebook.noteById(id).text === name)!;
  return { expensesCopyId: copyNamed("Expenses"), shopsCopyId: copyNamed("Shops") };
}

beforeEach(async () => {
  notebook = await openNotebook();
  shopsId = createDatabase("Shops", 0);
  expensesId = createDatabase("Expenses", 1000);
  notebook.perform(({ databaseCommands }) =>
    databaseCommands.addColumn(expensesId, { name: "Shop", kind: "reference", referencedDatabaseId: shopsId }),
  );
  setValue(shopsId, "Name", "Silpo");
  setValue(expensesId, "Name", "Milk");
  setValue(expensesId, "Shop", recordsOf(shopsId)[0].id);
});

describe("a reference column", () => {
  it("shows the referenced row's current name", () => {
    expect(shownText(expensesId)).toEqual(["Milk\nSilpo"]);
    setValue(shopsId, "Name", "Novus");
    expect(shownText(expensesId)).toEqual(["Milk\nNovus"]);
  });

  it("creates a referenced row and points to it in one undo step", () => {
    const before = tables();
    createShop("ATB");
    expect(shownText(shopsId)).toEqual(["Silpo", "ATB"]);
    expect(shownText(expensesId)).toEqual(["Milk\nATB"]);
    undo();
    expect(tables()).toEqual(before);
  });

  it("creates nothing when the referenced database has no text column", () => {
    notebook.perform(({ databaseCommands }) => databaseCommands.deleteColumn(columnNamed(shopsId, "Name")));
    const before = tables();
    createShop("ATB");
    expect(tables()).toEqual(before);
  });

  it("creates a row in its own database when it refers to itself", () => {
    notebook.perform(({ databaseCommands }) =>
      databaseCommands.addColumn(shopsId, { name: "Owner", kind: "reference", referencedDatabaseId: shopsId }),
    );
    const [silpo] = recordsOf(shopsId);
    const owner = columnNamed(shopsId, "Owner");
    notebook.perform(({ databaseCommands }) => databaseCommands.createOption(silpo.id, owner.id, "Fozzy"));
    expect(shownText(shopsId)).toEqual(["Silpo\nFozzy", "Fozzy"]);
  });

  it("looks empty while the referenced row is deleted, and undo brings the name back", () => {
    const [shop] = recordsOf(shopsId);
    notebook.perform(({ databaseCommands }) => databaseCommands.deleteRecord(shop.id));
    expect(shownText(expensesId)).toEqual(["Milk"]);
    undo();
    expect(shownText(expensesId)).toEqual(["Milk\nSilpo"]);
  });

  it("looks empty while the referenced database is deleted, and undo brings everything back", () => {
    const before = tables();
    notebook.perform(({ commands }) => commands.delete({ noteIds: [shopsId] }));
    expect(shownText(expensesId)).toEqual(["Milk"]);
    undo();
    expect(tables()).toEqual(before);
  });

  it("joins the copies when both databases are copied together", () => {
    const { expensesCopyId, shopsCopyId } = copy([expensesId, shopsId]);
    expect(columnNamed(expensesCopyId, "Shop").referencedDatabaseId).toBe(shopsCopyId);
    setValue(shopsId, "Name", "Novus");
    expect(shownText(expensesCopyId)).toEqual(["Milk\nSilpo"]);
  });

  it("keeps pointing to the original when only its database is copied", () => {
    const { expensesCopyId } = copy([expensesId]);
    setValue(shopsId, "Name", "Novus");
    expect(shownText(expensesCopyId)).toEqual(["Milk\nNovus"]);
  });

  it("shows the name in a copied markdown table and is found by it", () => {
    const { notes, columns, records } = notebook.current();
    expect(copiedClippingOf([expensesId], notebook.current(), "en").markdown).toContain("| Milk | Silpo |");
    const searched = { notes, recordTextByDatabase: recordTextByDatabaseOf(columns, records, "en") };
    expect(byId(matchesIn(undefined, searched, /Silpo/gu).map(({ note }) => note))).toEqual(
      byId([shopsId, expensesId].map(notebook.noteById)),
    );
  });

  it("survives export and import into another notebook", async () => {
    const file: unknown = JSON.parse(JSON.stringify(notebook.current().backup.readBackup()));
    const other = await openNotebook();
    other.perform(({ commands, backup }) => commands.importInto(undefined, "file", backup.rowsOfBackup(file)!));
    const importedId = other.current().notes.find(({ text }) => text === "Expenses")!.id;
    expect(shownText(importedId, other)).toEqual(["Milk\nSilpo"]);
  });

  it("looks empty in a notebook that got its database without the referenced one", async () => {
    const clipping = copiedClippingOf([expensesId], notebook.current(), "en");
    const other = await openNotebook();
    const [importedId] = other.perform(({ commands }) => commands.paste(undefined, clipping, { x: 0, y: 0 }));
    expect(shownText(importedId, other)).toEqual(["Milk"]);
  });
});
