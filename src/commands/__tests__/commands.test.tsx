import { beforeEach, describe, expect, it } from "vitest";
import { byId, openNotebook } from "../../__tests__/testNotebook";
import { copiedClippingOf, notesOn, visibleLinksOn } from "../../derived/derived";

let notebook: Awaited<ReturnType<typeof openNotebook>>;
let a: string;
let b: string;
let c: string;

beforeEach(async () => {
  notebook = await openNotebook();
  notebook.perform(({ commands }) => {
    a = commands.create(undefined, { x: 10, y: 20 }, "A");
    b = commands.create(undefined, { x: 311, y: 57 }, "B");
    c = commands.create(undefined, { x: -90, y: 400 }, "C");
  });
  notebook.perform(({ commands }) => {
    commands.link(a, b);
    commands.link(b, c);
  });
});

const tables = () => ({ notes: byId(notebook.current().notes), links: byId(notebook.current().links) });
const wrap = (...ids: string[]) => notebook.perform(({ commands }) => commands.wrap(ids));
const unwrap = (id: string) => notebook.perform(({ commands }) => commands.unwrap([id]));
const undo = () => notebook.perform(({ history }) => history.undo());
const placeOf = (id: string) => {
  const { x, y } = notebook.noteById(id);
  return { x, y };
};

describe("wrap and unwrap", () => {
  it("returns positions, parents and links to what they were", () => {
    const before = tables();
    const idea = wrap(a, b);
    expect(notebook.noteById(a).parentId).toBe(idea);
    expect(notesOn(undefined, notebook.current().notes).map(({ id }) => id).sort()).toEqual([c, idea].sort());
    expect(unwrap(idea).sort()).toEqual([a, b].sort());
    expect(tables()).toEqual(before);
  });

  it("shifts the arrangement as far as the idea was moved", () => {
    const [placeOfA, placeOfB] = [placeOf(a), placeOf(b)];
    const idea = wrap(a, b);
    const { x, y } = placeOf(idea);
    notebook.perform(({ commands }) => commands.move([{ id: idea, x: x + 100, y: y - 30 }]));
    unwrap(idea);
    expect(placeOf(a)).toEqual({ x: placeOfA.x + 100, y: placeOfA.y - 30 });
    expect(placeOf(b)).toEqual({ x: placeOfB.x + 100, y: placeOfB.y - 30 });
  });

  it.each(["outer first", "inner first"])("unwraps a wrap inside a wrap, %s", (order) => {
    const before = tables();
    const inner = wrap(a, b);
    const outer = wrap(inner, c);
    for (const idea of order === "outer first" ? [outer, inner] : [inner, outer]) unwrap(idea);
    expect(tables()).toEqual(before);
  });

  it("is one step to undo, together with the summary typed after it", () => {
    const before = tables();
    const idea = notebook.perform(({ commands }) => commands.wrap([a, b], "wrapping"));
    notebook.perform(({ commands }) => commands.edit(idea, "Both", "wrapping"));
    expect(notebook.noteById(idea).text).toBe("Both");
    undo();
    expect(tables()).toEqual(before);
  });

  it("drops a link drawn to the idea itself, and one undo returns it", () => {
    const idea = wrap(a);
    notebook.perform(({ commands }) => commands.link(idea, c));
    const wrapped = tables();
    unwrap(idea);
    expect(notebook.current().links).toHaveLength(2);
    undo();
    expect(tables()).toEqual(wrapped);
  });
});

describe("delete", () => {
  it("removes an idea with its contents and their links, and one undo returns everything", () => {
    const inner = wrap(a, b);
    const outer = wrap(inner);
    const before = tables();
    notebook.perform(({ commands }) => commands.delete({ noteIds: [outer] }));
    expect(notebook.current().notes.map(({ id }) => id)).toEqual([c]);
    expect(notebook.current().links).toEqual([]);
    undo();
    expect(tables()).toEqual(before);
  });

  it("removes a link by itself", () => {
    const [{ id }] = notebook.current().links;
    notebook.perform(({ commands }) => commands.delete({ noteIds: [], linkIds: [id] }));
    expect(notebook.current().links).toHaveLength(1);
    expect(notebook.current().notes).toHaveLength(3);
  });
});

describe("link", () => {
  it("joins the same two notes only once, in either direction", () => {
    notebook.perform(({ commands }) => commands.link(b, a));
    notebook.perform(({ commands }) => commands.link(a, b));
    expect(notebook.current().links).toHaveLength(2);
  });
});

describe("copy and paste", () => {
  it("pastes under new ids, with links, contents and arrangement", () => {
    const idea = wrap(a, b);
    const { notes, links } = notebook.current();
    const clipping = copiedClippingOf([idea, c], notebook.current(), "en");
    const pastedIds = notebook.perform(({ commands }) => commands.paste(undefined, clipping, { x: 1000, y: 2000 }));

    const originalIds = new Set(notes.map(({ id }) => id));
    const pasted = notebook.current().notes.filter(({ id }) => !originalIds.has(id));
    expect(pasted.map(({ text }) => text).sort()).toEqual(["", "A", "B", "C"]);
    const [newIdea] = pasted.filter(({ kind }) => kind === "idea");
    const newC = pasted.find(({ text }) => text === "C")!;
    expect(pastedIds.sort()).toEqual([newIdea.id, newC.id].sort());
    expect(newC.x - newIdea.x).toBe(placeOf(c).x - placeOf(idea).x);
    expect(newC.y - newIdea.y).toBe(placeOf(c).y - placeOf(idea).y);
    expect(Math.min(newC.x, newIdea.x)).toBe(1000);
    expect(Math.min(newC.y, newIdea.y)).toBe(2000);
    const insideTexts = notesOn(newIdea.id, pasted).map(({ text, x, y }) => ({ text, x, y }));
    expect(insideTexts).toEqual(notesOn(idea, notes).map(({ text, x, y }) => ({ text, x, y })));

    const newLinks = notebook.current().links.filter(({ id }) => !links.some((link) => link.id === id));
    expect(newLinks).toHaveLength(2);
    expect(newLinks.flatMap(({ fromId, toId }) => [fromId, toId]).some((id) => originalIds.has(id))).toBe(false);
    expect(visibleLinksOn(undefined, pasted, newLinks)).toHaveLength(1);
  });

  it("leaves out links to notes that weren't copied, and is one step to undo", () => {
    const before = tables();
    const clipping = copiedClippingOf([a], notebook.current(), "en");
    notebook.perform(({ commands }) => commands.paste(undefined, clipping, { x: 0, y: 0 }));
    expect(notebook.current().links).toHaveLength(2);
    expect(notebook.current().notes).toHaveLength(4);
    undo();
    expect(tables()).toEqual(before);
  });
});

describe("turning a wrap into an idea", () => {
  const nestedWraps = ':::wrap{#w summary="Why [it] works"}\nBecause :wrap[of this]{#in summary="reasons"}.\n:::';
  const text = `Before\n\n${nestedWraps}\n\nAfter :wrap[x]{#other summary="y"}`;

  const ideasOn = (canvasId?: string) => notesOn(canvasId, notebook.current().notes).filter(({ kind }) => kind === "idea");

  it("moves the detail with its nested wraps, leaves a link, and is one step to undo", () => {
    const outer = wrap(a, b);
    notebook.perform(({ commands }) => commands.edit(a, text));
    const before = tables();
    notebook.perform(({ commands }) => commands.turnWrapIntoIdea(a, "w"));

    const [idea] = ideasOn(outer);
    expect(idea.text).toBe("Why [it] works");
    expect(notesOn(idea.id, notebook.current().notes).map((note) => note.text)).toEqual(['Because :wrap[of this]{#in summary="reasons"}.']);
    expect(notebook.noteById(a).text).toBe(`Before\n\n[Why \\[it\\] works](#/${idea.id})\n\nAfter :wrap[x]{#other summary="y"}`);
    undo();
    expect(tables()).toEqual(before);
  });

  it("places every idea to the right of the note, over nothing", () => {
    notebook.perform(({ commands }) => commands.edit(a, text));
    notebook.perform(({ commands }) => commands.turnWrapIntoIdea(a, "w"));
    notebook.perform(({ commands }) => commands.turnWrapIntoIdea(a, "other"));
    const [first, second] = ideasOn();
    const note = notebook.noteById(a);
    const besideNote = notebook.noteById(b);
    for (const idea of [first, second]) {
      expect(idea.x).toBeGreaterThan(note.x + note.width!);
      expect(idea.y).toBeGreaterThan(besideNote.y + 320);
    }
    expect(second.y).toBeGreaterThan(first.y + 40);
  });

  it("does nothing for a wrap that is gone", () => {
    const before = tables();
    notebook.perform(({ commands }) => commands.turnWrapIntoIdea(a, "gone"));
    expect(tables()).toEqual(before);
  });
});
