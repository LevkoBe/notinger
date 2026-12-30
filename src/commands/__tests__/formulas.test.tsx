import { readFormula } from "@levkobe/c7one-dev/formulas";
import { beforeEach, describe, expect, it } from "vitest";
import { openNotebook } from "../../__tests__/testNotebook";
import type { Column, NotebookTables } from "../../data/data";
import type { ColumnKind } from "../../data/schema";
import { NotebookNames, type LanguageTexts } from "../../derived/derived";
import { translators } from "../../i18n/i18n";

let notebook: Awaited<ReturnType<typeof openNotebook>>;
let expensesId: string;

const place = { x: 0, y: 0 };
const englishTexts = { locale: "en" as const, t: translators.en.t as LanguageTexts["t"] };
const perform: typeof notebook.perform = (run) => notebook.perform(run);
const tables = (): NotebookTables => notebook.current();
const textOf = (id: string) => notebook.noteById(id).text;
const undo = () => perform(({ history }) => history.undo());

function resultOn(canvasId: string | undefined, source: string) {
  const outcome = new NotebookNames(tables(), englishTexts).namesOn(canvasId).formulaScope.resultOf(readFormula(source));
  return "value" in outcome ? outcome.value : outcome.problem.kind;
}

const write = (text: string, canvasId?: string) => perform(({ commands }) => commands.create(canvasId, place, text));
const columnNamed = (name: string): Column =>
  tables().columns.find((column) => column.name === name && column.databaseId === expensesId)!;
const viewNamed = (name: string) => tables().views.find((view) => view.name === name)!;

function createDatabase(name: string, canvasId?: string): string {
  const id = perform(({ commands }) => commands.createDatabase(canvasId, place, "What"));
  perform(({ commands }) => commands.edit(id, name));
  return id;
}

function addColumn(name: string, kind: ColumnKind, values: unknown[]) {
  const columnId = perform(({ databaseCommands }) => databaseCommands.addColumn(expensesId, { name, kind }));
  const records = tables().records.filter(({ databaseId }) => databaseId === expensesId);
  records.forEach(({ id }, index) => perform(({ databaseCommands }) => databaseCommands.setValue(id, columnId, values[index])));
}

const renameColumn = (name: string, newName: string) =>
  perform(({ databaseCommands }) => databaseCommands.changeColumn(columnNamed(name).id, { name: newName, kind: columnNamed(name).kind }));

beforeEach(async () => {
  notebook = await openNotebook();
  expensesId = createDatabase("Expenses");
  for (let count = 0; count < 2; count++) perform(({ databaseCommands }) => databaseCommands.addRecord(expensesId));
  addColumn("Amount paid", "number", [40, undefined, 10.5]);
  addColumn("Paid", "boolean", [true, false, undefined]);
  addColumn("Length", "duration", [90, 30, "unfit"]);
  addColumn("Day", "date", ["2026-12-30", "2026-01-02", "someday"]);
  addColumn("Start", "datetime", [new Date(2026, 11, 30, 14, 30).toISOString()]);
});

describe("what a formula reads", () => {
  it("reads every row of a column, and skips empty and unfit cells", () => {
    expect(resultOn(undefined, "sum(expenses.amount_paid)")).toBe(50.5);
    expect(resultOn(undefined, "sum(Expenses.Paid)")).toBe(1);
    expect(resultOn(undefined, "sum(Expenses.Length)")).toBe(120);
    expect(resultOn(undefined, "max(Expenses.Day) || '/' || count(Expenses.Day)")).toBe("2026-12-30/2");
    expect(resultOn(undefined, "max(Expenses.Start)")).toBe("2026-12-30 14:30");
    expect(resultOn(undefined, "count(Expenses.What)")).toBe(0);
  });

  it("reads a reference as the name of its row", () => {
    const shopsId = createDatabase("Shops");
    const shopName = tables().columns.find(({ databaseId }) => databaseId === shopsId)!;
    const shop = tables().records.find(({ databaseId }) => databaseId === shopsId)!;
    perform(({ databaseCommands }) => databaseCommands.setValue(shop.id, shopName.id, "Silpo"));
    perform(({ databaseCommands }) => databaseCommands.addColumn(expensesId, { name: "Shop", kind: "reference", referencedDatabaseId: shopsId }));
    const [expense] = tables().records.filter(({ databaseId }) => databaseId === expensesId);
    perform(({ databaseCommands }) => databaseCommands.setValue(expense.id, columnNamed("Shop").id, shop.id));
    expect(resultOn(undefined, "max(Expenses.Shop)")).toBe("Silpo");
    expect(resultOn(undefined, "count(Expenses.Shop)")).toBe(1);
  });

  it("reads the rows a saved view shows, and follows its filter, the cells and the type", () => {
    const paid = { filterByColumnId: { [columnNamed("Paid").id]: { type: "is" as const, value: true } } };
    perform(({ viewCommands }) => viewCommands.addView(expensesId, { name: "Paid ones" }));
    perform(({ viewCommands }) => viewCommands.changeArrangement(viewNamed("Paid ones"), paid));
    expect(resultOn(undefined, "sum(Expenses.Paid_ones.Amount_paid)")).toBe(40);

    const third = tables().records.filter(({ databaseId }) => databaseId === expensesId)[2];
    perform(({ databaseCommands }) => databaseCommands.setValue(third.id, columnNamed("Paid").id, true));
    expect(resultOn(undefined, "sum(Expenses.Paid_ones.Amount_paid)")).toBe(50.5);

    perform(({ viewCommands }) => viewCommands.changeArrangement(viewNamed("Paid ones"), {}));
    expect(resultOn(undefined, "count(Expenses.Paid_ones.Day)")).toBe(2);

    const { id, name } = columnNamed("Amount paid");
    perform(({ databaseCommands }) => databaseCommands.changeColumn(id, { name, kind: "date" }));
    expect(resultOn(undefined, "count(Expenses.Amount_paid)")).toBe(0);
  });

  it("uses definitions from any note of the scope, closed wraps included, and follows their text", () => {
    const rateId = write('Rate :wrap[is [[rate = 41.5]]]{#w summary="here"}');
    expect(resultOn(undefined, "rate * 2")).toBe(83);
    perform(({ commands }) => commands.edit(rateId, "[[rate = 2]]"));
    expect(resultOn(undefined, "rate * 2")).toBe(4);
    write("`[[rate = 3]]` is only an example");
    expect(resultOn(undefined, "rate * 2")).toBe(4);
    write("[[Rate = 3]]");
    expect(resultOn(undefined, "rate * 2")).toBe("duplicateName");
  });
});

describe("scopes", () => {
  it("keep ideas apart until a canvas around them shares its names", () => {
    const ideaId = perform(({ commands }) => commands.wrap([write("[[rate = 2]]")]));
    expect(resultOn(undefined, "rate")).toBe("unknownName");
    expect(resultOn(ideaId, "rate")).toBe(2);
    expect(resultOn(ideaId, "count(Expenses.Day)")).toBe("unknownName");

    perform(({ commands }) => commands.shareNames(undefined, "shared"));
    expect(resultOn(undefined, "rate")).toBe(2);
    expect(resultOn(ideaId, "count(Expenses.Day)")).toBe(2);

    perform(({ commands }) => commands.shareNames(ideaId, "separate"));
    expect(resultOn(undefined, "rate")).toBe("unknownName");
    perform(({ commands }) => commands.shareNames(ideaId, undefined));
    expect(resultOn(undefined, "rate")).toBe(2);
    perform(({ commands }) => commands.shareNames(undefined, "separate"));
    expect(resultOn(undefined, "rate")).toBe("unknownName");
    expect(tables().notebook).toHaveLength(1);
  });

  it("tell where a name went when its database is wrapped", () => {
    const ideaId = perform(({ commands }) => commands.wrap([expensesId]));
    const names = new NotebookNames(tables(), englishTexts);
    expect(names.noteInOtherScopeNaming("expenses.Day", undefined)?.id).toBe(expensesId);
    expect(names.noteInOtherScopeNaming("Expenses.gone", ideaId)).toBeUndefined();
    expect(names.noteInOtherScopeNaming("nowhere", undefined)).toBeUndefined();
  });

  it("are undone, copied with their idea, and kept from mixing by an import", () => {
    const ideaId = perform(({ commands }) => commands.wrap([write("[[rate = 2]]")]));
    perform(({ commands }) => commands.shareNames(ideaId, "shared"));
    undo();
    expect(notebook.noteById(ideaId).names).toBeUndefined();
    perform(({ history }) => history.redo());

    perform(({ commands }) => commands.shareNames(undefined, "shared"));
    const file = JSON.parse(JSON.stringify(notebook.current().backup.readBackup()));
    const importedTables = notebook.current().backup.rowsOfBackup(file)!;
    const importedId = perform(({ commands }) => commands.importInto(undefined, "file", importedTables));
    expect(notebook.noteById(importedId).names).toBe("shared");
    expect(tables().notes.find(({ parentId, kind }) => parentId === importedId && kind === "idea")?.names).toBe("shared");
    expect(resultOn(undefined, "count(Expenses.Day)")).toBe(2);
    expect(resultOn(importedId, "count(Expenses.Day)")).toBe(2);

    const separateId = perform(({ commands }) => commands.importInto(undefined, "older file", { ...importedTables, notebook: [] }));
    expect(notebook.noteById(separateId).names).toBe("separate");
  });
});

describe("renaming", () => {
  const source = "| a |\n| - |\n| [[sum(Expenses.Amount_paid) \\|\\| 'Expenses.Amount_paid']] |\n\n`[[Expenses.Amount_paid]]` Expenses.Amount_paid";
  let noteId: string;
  beforeEach(() => {
    perform(({ viewCommands }) => viewCommands.addView(expensesId, { name: "Unpaid" }));
    noteId = write("[[sum(expenses.unpaid.amount_paid) + sum(Expenses.Amount_paid) + count(Other.Amount_paid)]]");
  });

  it("rewrites the formulas that use a database, a column or a view", () => {
    perform(({ commands }) => commands.edit(expensesId, "Money spent"));
    expect(textOf(noteId)).toBe("[[sum(Money_spent.unpaid.amount_paid) + sum(Money_spent.Amount_paid) + count(Other.Amount_paid)]]");
    renameColumn("Amount paid", "Sum");
    expect(textOf(noteId)).toBe("[[sum(Money_spent.unpaid.Sum) + sum(Money_spent.Sum) + count(Other.Amount_paid)]]");
    perform(({ viewCommands }) => viewCommands.changeView(viewNamed("Unpaid"), { name: "To pay" }));
    expect(textOf(noteId)).toBe("[[sum(Money_spent.To_pay.Sum) + sum(Money_spent.Sum) + count(Other.Amount_paid)]]");
  });

  it("is one step to undo", () => {
    const before = textOf(noteId);
    renameColumn("Amount paid", "Sum");
    undo();
    expect(textOf(noteId)).toBe(before);
    expect(columnNamed("Amount paid")).toBeDefined();
  });

  it("leaves code, texts in formulas and ordinary text alone", () => {
    const id = write(source);
    renameColumn("Amount paid", "Sum");
    expect(textOf(id)).toBe(source.replace("sum(Expenses.Amount_paid)", "sum(Expenses.Sum)"));
  });

  it("leaves other scopes alone", () => {
    const ideaId = perform(({ commands }) => commands.wrap([write("[[1]]")]));
    const id = write("[[sum(Expenses.Amount_paid)]]", ideaId);
    renameColumn("Amount paid", "Sum");
    expect(textOf(id)).toBe("[[sum(Expenses.Amount_paid)]]");
  });

  it("never lets the formulas of one database follow another with the same name", () => {
    const before = textOf(noteId);
    const copyId = createDatabase("Expenses");
    perform(({ commands }) => commands.edit(copyId, "Expenses of 2027"));
    expect(textOf(noteId)).toBe(before);

    perform(({ commands }) => commands.edit(copyId, "Trips"));
    perform(({ commands }) => commands.edit(expensesId, "Trips"));
    expect(textOf(noteId)).toBe(before);
  });
});
