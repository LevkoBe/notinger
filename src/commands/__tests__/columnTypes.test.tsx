import { beforeEach, describe, expect, it } from "vitest";
import { openNotebook } from "../../__tests__/testNotebook";
import type { ColumnKind } from "../../data/schema";
import { copiedClippingOf, columnsOf, matchesIn, recordTextByDatabaseOf } from "../../derived/derived";

let notebook: Awaited<ReturnType<typeof openNotebook>>;
let databaseId: string;

const isoTime = new Date(2026, 11, 30, 14, 30).toISOString();

const columnNamed = (name: string) => columnsOf(databaseId, notebook.current().columns).find((column) => column.name === name)!;
const record = () => notebook.current().records[0];
const valueIn = (name: string) => record().valueByColumnId[columnNamed(name).id];
const undo = () => notebook.perform(({ history }) => history.undo());
const lastMarkdownLine = () => copiedClippingOf([databaseId], notebook.current(), "en").markdown.split("\n").pop();

function addColumn(name: string, kind: ColumnKind, value: unknown) {
  notebook.perform(({ databaseCommands }) => databaseCommands.addColumn(databaseId, { name, kind }));
  notebook.perform(({ databaseCommands }) => databaseCommands.setValue(record().id, columnNamed(name).id, value));
}

function changeKind(name: string, kind: ColumnKind) {
  notebook.perform(({ databaseCommands }) => databaseCommands.changeColumn(columnNamed(name).id, { name, kind }));
}

function isFound(pattern: RegExp, locale = "en") {
  const { notes, columns, records } = notebook.current();
  return matchesIn(undefined, { notes, recordTextByDatabase: recordTextByDatabaseOf(columns, records, locale) }, pattern).length > 0;
}

beforeEach(async () => {
  notebook = await openNotebook();
  databaseId = notebook.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  addColumn("Start", "datetime", isoTime);
  addColumn("Tags", "textList", ["home", "urgent"]);
  addColumn("Length", "duration", 90);
});

describe("date and time, tags and duration columns", () => {
  it("are found by the text they show, in the language of the app", () => {
    expect(isFound(/2026-12-30 14:30/gu)).toBe(true);
    expect(isFound(/urgent/gu)).toBe(true);
    expect(isFound(/1 hr/gu)).toBe(true);
    expect(isFound(/1 год/gu)).toBe(false);
    expect(isFound(/1 год/gu, "uk")).toBe(true);
  });

  it("are copied to other programs as readable text", () => {
    expect(lastMarkdownLine()).toBe("|  | 2026-12-30 14:30 | home, urgent | 1 hr 30 min |");
  });

  it("have no text for a value left over from another type", () => {
    changeKind("Start", "textList");
    changeKind("Tags", "duration");
    changeKind("Length", "datetime");
    expect(lastMarkdownLine()).toBe("|  |  |  |  |");
  });

  it("keep their values when the type changes and returns", () => {
    changeKind("Tags", "number");
    changeKind("Start", "duration");
    changeKind("Tags", "textList");
    changeKind("Start", "datetime");
    expect(valueIn("Tags")).toEqual(["home", "urgent"]);
    expect(valueIn("Start")).toBe(isoTime);
  });

  it("read a number as minutes", () => {
    addColumn("Minutes", "number", 45);
    changeKind("Minutes", "duration");
    expect(isFound(/45 min/gu)).toBe(true);
  });

  it("return the previous value with one undo", () => {
    notebook.perform(({ databaseCommands }) => databaseCommands.setValue(record().id, columnNamed("Tags").id, undefined));
    expect(valueIn("Tags")).toBeUndefined();
    undo();
    expect(valueIn("Tags")).toEqual(["home", "urgent"]);
  });
});
