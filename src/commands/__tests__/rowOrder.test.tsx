import { beforeEach, describe, expect, it } from "vitest";
import { byId, openNotebook } from "../../__tests__/testNotebook";
import {
  boardCardsOf,
  boardColumnsOf,
  copiedClippingOf,
  columnsOf,
  editableRowOf,
  neighbourAt,
  recordsOf,
  referencedRecordsOf,
  type RowNeighbour,
} from "../../derived/derived";

let notebook: Awaited<ReturnType<typeof openNotebook>>;
let databaseId: string;
let nameColumnId: string;
let statusColumnId: string;

const records = (id = databaseId) => recordsOf(id, notebook.current().records);
const namesIn = (id: string, columnId: string) => records(id).map(({ valueByColumnId }) => valueByColumnId[columnId]).join("");
const names = () => namesIn(databaseId, nameColumnId);
const idOf = (name: string) => records().find(({ valueByColumnId }) => valueByColumnId[nameColumnId] === name)!.id;
const statusOf = (name: string) => records().find(({ id }) => id === idOf(name))!.valueByColumnId[statusColumnId];
const undo = () => notebook.perform(({ history }) => history.undo());

function addRow(name: string, status?: string) {
  const values = { [nameColumnId]: name, ...(status && { [statusColumnId]: status }) };
  return notebook.perform(({ databaseCommands }) => databaseCommands.addRecord(databaseId, values));
}

function move(name: string, side: RowNeighbour["side"], neighbourName: string) {
  const neighbour = { id: idOf(neighbourName), side };
  notebook.perform(({ databaseCommands }) => databaseCommands.moveRecord(idOf(name), neighbour));
}

function expectOneUndoStep(change: () => void) {
  const before = byId(notebook.current().records);
  change();
  expect(byId(notebook.current().records)).not.toEqual(before);
  undo();
  expect(byId(notebook.current().records)).toEqual(before);
}

beforeEach(async () => {
  notebook = await openNotebook();
  databaseId = notebook.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  nameColumnId = columnsOf(databaseId, notebook.current().columns)[0].id;
  const status = { name: "Status", kind: "choice", choices: ["To do", "Done"] } as const;
  statusColumnId = notebook.perform(({ databaseCommands }) =>
    databaseCommands.addColumn(databaseId, { ...status, choices: [...status.choices] }),
  );
  const [firstRecord] = notebook.current().records;
  notebook.perform(({ databaseCommands }) => databaseCommands.deleteRecord(firstRecord.id));
  addRow("a", "To do");
  addRow("b", "Done");
  addRow("c", "To do");
  addRow("d");
});

describe("the order of rows", () => {
  it.each<[string, RowNeighbour["side"], string, string]>([
    ["d", "before", "a", "dabc"],
    ["d", "before", "b", "adbc"],
    ["a", "after", "b", "bacd"],
    ["a", "after", "d", "bcda"],
    ["b", "after", "a", "abcd"],
  ])("moves %s %s %s", (name, side, neighbourName, expectedNames) => {
    move(name, side, neighbourName);
    expect(names()).toBe(expectedNames);
  });

  it("numbers the rows with the first move, in one undo step, and then changes only the moved row", () => {
    expect(records().every(({ position }) => position === undefined)).toBe(true);
    expectOneUndoStep(() => move("d", "before", "b"));
    move("d", "before", "b");
    const before = records();
    move("c", "before", "a");
    expect(names()).toBe("cadb");
    expect(records().filter((record) => !before.includes(record)).map(({ id }) => id)).toEqual([idOf("c")]);
  });

  it("keeps new rows last after a move", () => {
    addRow("e");
    move("e", "before", "a");
    addRow("f");
    expect(names()).toBe("eabcdf");
  });

  it("puts a duplicate right after its row, in one undo step", () => {
    const duplicate = () => notebook.perform(({ databaseCommands }) => databaseCommands.duplicateRecord(idOf("b")));
    expectOneUndoStep(duplicate);
    duplicate();
    expect(names()).toBe("abbcd");
  });

  it("keeps a resized column's width in a duplicated database", () => {
    notebook.perform(({ databaseCommands }) => databaseCommands.resizeColumn(nameColumnId, 222));
    const [copyId] = notebook.perform(({ commands }) => commands.duplicate([databaseId], { x: 30, y: 30 }));
    expect(notebook.noteById(copyId)).toMatchObject({ x: 30, y: 30 });
    expect(columnsOf(copyId, notebook.current().columns).map(({ width }) => width)).toEqual([222, undefined]);
    expect(namesIn(copyId, columnsOf(copyId, notebook.current().columns)[0].id)).toBe("abcd");
  });

  it("survives many moves into the same gap", () => {
    for (let round = 0; round < 40; round += 1) {
      move("c", "after", "a");
      expect(names().startsWith("ac")).toBe(true);
      move("b", "after", "a");
      expect(names()).toBe("abcd");
    }
    expect(new Set(records().map(({ position }) => position)).size).toBe(4);
  });

  it("is the order of the names offered by a reference column", () => {
    move("d", "before", "a");
    const referring = { id: "r", databaseId, name: "Ref", kind: "reference", referencedDatabaseId: databaseId, choices: undefined, position: 9, width: undefined } as const;
    expect(referencedRecordsOf([referring], notebook.current()).map(({ label }) => label).join("")).toBe("dabc");
  });

  it("is kept by a copy, its markdown table and an exported file", async () => {
    move("d", "before", "a");
    const clipping = copiedClippingOf([databaseId], notebook.current(), "en");
    expect([...clipping.markdown.matchAll(/^\| ([a-d]) /gm)].map(([, name]) => name).join("")).toBe("dabc");
    const [copyId] = notebook.perform(({ commands }) => commands.paste(undefined, clipping, { x: 900, y: 0 }));
    expect(namesIn(copyId, columnsOf(copyId, notebook.current().columns)[0].id)).toBe("dabc");

    const file: unknown = JSON.parse(JSON.stringify(notebook.current().backup.readBackup()));
    const other = await openNotebook();
    other.perform(({ backup }) => backup.restoreBackup(file));
    const imported = recordsOf(databaseId, other.current().records);
    expect(imported.map(({ valueByColumnId }) => valueByColumnId[nameColumnId]).join("")).toBe("dabc");
  });
});

describe("a card on a board", () => {
  const statusColumn = () => notebook.current().columns.find(({ id }) => id === statusColumnId)!;
  const cards = () => boardCardsOf(records().map(editableRowOf), statusColumn());

  function dropAt(name: string, choice: string, index: number, shownCards = cards()) {
    const neighbour = neighbourAt(shownCards, idOf(name), choice, index);
    notebook.perform(({ databaseCommands }) => databaseCommands.placeCard(idOf(name), statusColumnId, choice || undefined, neighbour));
  }

  it("changes its choice and its place in one undo step", () => {
    expectOneUndoStep(() => dropAt("b", "To do", 1));
    dropAt("b", "To do", 1);
    expect(statusOf("b")).toBe("To do");
    expect(names()).toBe("abcd");
    dropAt("d", "To do", 0);
    expect(names()).toBe("dabc");
  });

  it("lands after the last card of a column, and in an empty one keeps its place", () => {
    dropAt("b", "To do", 2);
    expect(names()).toBe("acbd");
    dropAt("a", "Done", 0);
    expect(statusOf("a")).toBe("Done");
    expect(names()).toBe("acbd");
  });

  it("lands between the shown cards when others are filtered out", () => {
    addRow("e", "To do");
    const shownCards = cards().filter(({ id }) => id !== idOf("c"));
    dropAt("b", "To do", 1, shownCards);
    expect(names()).toBe("acdbe");
  });

  it("loses its choice in the empty column", () => {
    dropAt("a", "", 0);
    expect(statusOf("a")).toBeUndefined();
  });

  it("counts a value that isn't a choice as empty", () => {
    addRow("e", "gone");
    expect(cards().map(({ column }) => column)).toEqual(["To do", "Done", "To do", "", ""]);
  });

  it("sees an empty column first, and only while a card needs it", () => {
    const columnLabels = () => boardColumnsOf(cards(), statusColumn(), "Empty").map(({ label }) => label);
    expect(columnLabels()).toEqual(["Empty", "To do", "Done"]);
    dropAt("d", "Done", 0);
    expect(columnLabels()).toEqual(["To do", "Done"]);
  });
});
