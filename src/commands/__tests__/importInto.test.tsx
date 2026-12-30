import { beforeEach, describe, expect, it } from "vitest";
import { byId, openNotebook } from "../../__tests__/testNotebook";
import type { NotebookTables } from "../../data/data";
import { notesOn } from "../../derived/derived";

let notebook: Awaited<ReturnType<typeof openNotebook>>;
let ownNoteId: string;

const importedFile: NotebookTables = {
  notebook: [],
  notes: [
    { id: "trees", kind: "idea", text: "Trees", parentId: undefined, x: 100, y: 50, width: undefined, names: undefined },
    { id: "avl", kind: "note", text: "See [graphs](#/graphs) and [elsewhere](#/unknown)", parentId: "trees", x: 7, y: 9, width: 240, names: undefined },
    { id: "graphs", kind: "note", text: "`#/avl` and [trees](#/trees)", parentId: undefined, x: 500, y: 80, width: 260, names: undefined },
  ],
  links: [
    { id: "known", fromId: "avl", toId: "graphs", label: "is a" },
    { id: "dangling", fromId: "avl", toId: "missing", label: undefined },
  ],
  columns: [],
  records: [],
  views: [],
};

beforeEach(async () => {
  notebook = await openNotebook();
  ownNoteId = notebook.perform(({ commands }) => commands.create(undefined, { x: 40, y: 30 }, "Mine"));
});

const tables = () => ({ notes: byId(notebook.current().notes), links: byId(notebook.current().links) });
const importFile = (canvasId?: string) => notebook.perform(({ commands }) => commands.importInto(canvasId, "file", importedFile));
const contentsOf = (ideaId: string) => {
  const [trees, graphs] = ["Trees", "`#/avl`"].map((start) => notesOn(ideaId, notebook.current().notes).find(({ text }) => text.startsWith(start))!);
  const [avl] = notesOn(trees.id, notebook.current().notes);
  return { trees, graphs, avl };
};

describe("importing a file", () => {
  it("adds one idea beside the notes that were there and leaves them alone", () => {
    const ownNote = notebook.noteById(ownNoteId);
    const ideaId = importFile();
    expect(notebook.noteById(ownNoteId)).toEqual(ownNote);
    expect(notesOn(undefined, notebook.current().notes).map(({ id }) => id).sort()).toEqual([ownNoteId, ideaId].sort());
    expect(notebook.noteById(ideaId)).toMatchObject({ kind: "idea", text: "file" });
    expect(notebook.noteById(ideaId).x).toBeGreaterThan(ownNote.x + ownNote.width!);
  });

  it("lands on the canvas it is given", () => {
    const outer = notebook.perform(({ commands }) => commands.wrap([ownNoteId]));
    expect(notebook.noteById(importFile(outer)).parentId).toBe(outer);
  });

  it("points parents, links and links in the text at the new notes, and drops a link without an end", () => {
    const { trees, graphs, avl } = contentsOf(importFile());
    expect(avl.text).toBe(`See [graphs](#/${graphs.id}) and [elsewhere](#/unknown)`);
    expect(graphs.text).toBe(`\`#/avl\` and [trees](#/${trees.id})`);
    expect(notebook.current().links).toMatchObject([{ fromId: avl.id, toId: graphs.id, label: "is a" }]);
  });

  it("can import the same file twice, and the copies don't share notes", () => {
    const [first, second] = [importFile(), importFile()];
    expect(notebook.current().notes).toHaveLength(9);
    expect(contentsOf(first).avl.text).toContain(contentsOf(first).graphs.id);
    expect(contentsOf(second).avl.text).toContain(contentsOf(second).graphs.id);
  });

  it("is one step to undo", () => {
    const before = tables();
    importFile();
    notebook.perform(({ history }) => history.undo());
    expect(tables()).toEqual(before);
  });

  it("gives back the arrangement of the file when the idea is unwrapped", () => {
    const ideaId = importFile();
    const { trees, graphs } = contentsOf(ideaId);
    notebook.perform(({ commands }) => commands.unwrap([ideaId]));
    const [topTrees, topGraphs] = [trees, graphs].map(({ id }) => notebook.noteById(id));
    expect([topTrees.parentId, topGraphs.parentId]).toEqual([undefined, undefined]);
    expect([topGraphs.x - topTrees.x, topGraphs.y - topTrees.y]).toEqual([400, 30]);
  });
});
