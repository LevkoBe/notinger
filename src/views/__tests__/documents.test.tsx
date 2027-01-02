import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  editor,
  imitateBrowser,
  itemElement,
  openApp,
  press,
  selectedIds,
  selectAllText,
  stopImitatingBrowser,
  storageSettled,
  type,
} from "../../__tests__/testApp";

let app: Awaited<ReturnType<typeof openApp>>;

beforeEach(async () => {
  await imitateBrowser();
  app = await openApp();
});
afterEach(stopImitatingBrowser);

const createNote = (text: string, parentId?: string) => app.perform(({ commands }) => commands.create(parentId, { x: 0, y: 0 }, text));
const undo = () => app.perform(({ history }) => history.undo());
const textOf = (id: string) => app.noteById(id)?.text;
const documentElement = () => document.querySelector<HTMLElement>("[data-c7-md-document]");
const shownMode = () => documentElement()?.dataset.c7MdDocument;
const pauseTyping = () => act(() => new Promise((resolve) => setTimeout(resolve, 600)));

async function openDocument(id: string) {
  await app.goTo(id);
  await waitFor(() => expect(documentElement()).not.toBeNull());
}

async function openCardEditor(id: string) {
  fireEvent.doubleClick(itemElement(id));
  await editor();
}

describe("an editing session", () => {
  const places = {
    document: {
      start: async (id: string) => {
        if (!documentElement()) await openDocument(id);
        press("e", { code: "KeyE", ctrlKey: true });
        await editor();
      },
      finish: async () => {
        press("Escape", {}, await editor());
        await waitFor(() => expect(shownMode()).toBe("interact"));
      },
    },
    card: {
      start: openCardEditor,
      finish: async () => {
        press("Escape", {}, await editor());
        await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
      },
    },
  };

  it.each(["document", "card"] as const)("of a %s is one undo step however often it saves, and the next one is another", async (place) => {
    const { start, finish } = places[place];
    const id = createNote("start");
    await start(id);
    await type("one ");
    await pauseTyping();
    expect(textOf(id)).toBe("one start");
    await type("two ");
    await pauseTyping();
    await type("three ");
    await finish();
    expect(textOf(id)).toBe("one two three start");
    await start(id);
    await type("four ");
    await finish();
    const textAfterSecondSession = textOf(id);
    expect(textAfterSecondSession).toContain("four ");

    undo();
    expect(textOf(id)).toBe("one two three start");
    undo();
    expect(textOf(id)).toBe("start");
    undo();
    expect(app.noteById(id)).toBeUndefined();
  });

  it("is saved when the page gets hidden, before typing pauses", async () => {
    const id = createNote("start");
    await openDocument(id);
    await places.document.start(id);
    await type("unsaved ");
    expect(textOf(id)).toBe("start");
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    vi.restoreAllMocks();
    expect(textOf(id)).toBe("unsaved start");
  });

  it("is saved when the document is left", async () => {
    const id = createNote("start");
    await openDocument(id);
    await places.document.start(id);
    await type("unsaved ");
    await app.goTo("");
    expect(textOf(id)).toBe("unsaved start");
  });
});

describe("a new note", () => {
  const draftNote = async () => {
    press("Escape");
    const board = document.querySelector<HTMLElement>("[data-c7-whiteboard]")!;
    fireEvent.contextMenu(board.querySelector(".react-flow__pane")!);
    fireEvent.click(await screen.findByRole("menuitem", { name: /New note/ }));
    await editor();
  };

  it("is saved while it is written, stays in the same editor, and is one undo step", async () => {
    await draftNote();
    const firstEditor = await editor();
    await type("one ");
    await pauseTyping();
    expect(app.current().notes.map(({ text }) => text)).toEqual(["one "]);
    expect(document.querySelectorAll("[data-c7-whiteboard-item]")).toHaveLength(1);
    expect(await editor()).toBe(firstEditor);
    await type("two");
    press("Escape", {}, firstEditor);
    await waitFor(() => expect(app.current().notes.map(({ text }) => text)).toEqual(["one two"]));
    await waitFor(() => expect(selectedIds()).toEqual([app.current().notes[0].id]));
    undo();
    expect(app.current().notes).toEqual([]);
  });

  it("leaves nothing behind when nothing is written", async () => {
    await draftNote();
    await type("  ");
    await pauseTyping();
    press("Escape", {}, await editor());
    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
    expect(app.current().notes).toEqual([]);
    expect(app.current().history.canUndo).toBe(false);
  });
});

describe("a note without text", () => {
  it("is deleted when its card was emptied, in one step with the editing", async () => {
    const id = createNote("start");
    await openCardEditor(id);
    await type("more ");
    await pauseTyping();
    await selectAllText();
    press("Delete", { code: "Delete", keyCode: 46 } as KeyboardEventInit, await editor());
    press("Escape", {}, await editor());
    await waitFor(() => expect(app.noteById(id)).toBeUndefined());
    undo();
    expect(textOf(id)).toBe("start");
  });

  it("stays when its document was emptied, opens in Edit, and shows on the canvas", async () => {
    const id = createNote("");
    await openDocument(id);
    expect(shownMode()).toBe("edit");
    await app.goTo("");
    expect(within(itemElement(id)).getByText("Empty note")).toBeDefined();
  });
});

describe("going between a canvas and a document", () => {
  it("opens the selected note with Enter, and Escape returns to it", async () => {
    const other = createNote("other");
    const inside = createNote("inside");
    const idea = app.perform(({ commands }) => commands.wrap([inside]));
    createNote("beside", idea);
    await app.goTo(idea);
    fireEvent.click(itemElement(inside));
    press("Enter", {}, document.body);
    await waitFor(() => expect(shownMode()).toBe("interact"));
    expect(location.hash).toBe(`#/${inside}`);
    expect(screen.getByRole("navigation").textContent).toContain("inside");
    press("Escape", {}, document.body);
    await waitFor(() => expect(location.hash).toBe(`#/${idea}`));
    await waitFor(() => expect(selectedIds()).toEqual([inside]));
    await app.goTo("");
    expect(selectedIds()).toEqual([]);
    expect(other).toBeDefined();
  });

  it("closes the find bar on the way", async () => {
    const id = createNote("needle");
    press("f", { code: "KeyF", ctrlKey: true }, document.body);
    expect(screen.getByRole("search")).toBeDefined();
    await openDocument(id);
    expect(screen.queryByRole("search")).toBeNull();
    press("f", { code: "KeyF", ctrlKey: true }, document.body);
    expect(screen.getAllByRole("search")).toHaveLength(1);
    await app.goTo("");
    expect(screen.queryByRole("search")).toBeNull();
  });
});

const wrappedText = 'A :wrap[long]{#w summary="short"} story';

describe("open wraps", () => {
  const wrapButton = () => screen.getByRole("button", { name: "short" });
  const isWrapOpen = () => wrapButton().getAttribute("aria-expanded") === "true";

  it("are shared by the card and the document, and by every level of a canvas", async () => {
    const id = createNote(wrappedText);
    await waitFor(() => expect(isWrapOpen()).toBe(false));
    fireEvent.click(wrapButton());
    expect(isWrapOpen()).toBe(true);
    await openDocument(id);
    expect(isWrapOpen()).toBe(true);
    fireEvent.click(wrapButton());
    await app.goTo("");
    expect(isWrapOpen()).toBe(false);
    press("+", { code: "Equal", ctrlKey: true, shiftKey: true }, document.body);
    expect(isWrapOpen()).toBe(true);
    press("_", { code: "Minus", ctrlKey: true, shiftKey: true }, document.body);
    expect(isWrapOpen()).toBe(false);
  });

  it("are remembered after a restart, except those of deleted notes", async () => {
    const databaseName = crypto.randomUUID();
    app.close();
    app = await openApp(databaseName);
    const kept = createNote(wrappedText);
    const deleted = createNote(wrappedText);
    await waitFor(() => expect(screen.getAllByRole("button", { name: "short" })).toHaveLength(2));
    screen.getAllByRole("button", { name: "short" }).forEach((button) => fireEvent.click(button));
    app.perform(({ commands }) => commands.delete({ noteIds: [deleted] }));
    await storageSettled();
    app.close();

    app = await openApp(databaseName);
    expect(isWrapOpen()).toBe(true);
    fireEvent.click(wrapButton());
    await storageSettled();
    const remembered = JSON.parse(localStorage.getItem("notinger-open-wraps")!).data;
    expect(Object.keys(remembered)).toEqual([kept]);
  });
});

describe("links between notes", () => {
  it("open the canvas of an idea", async () => {
    const inside = createNote("inside");
    const idea = app.perform(({ commands }) => commands.wrap([inside]));
    const id = createNote(`see [the idea](#/${idea})`);
    await openDocument(id);
    fireEvent.click(screen.getByRole("link", { name: "the idea" }));
    await waitFor(() => expect(location.hash).toBe(`#/${idea}`));
    await waitFor(() => expect(itemElement(inside)).not.toBeNull());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("say when the idea is deleted, and lead to a note directly", async () => {
    const target = createNote("target");
    const id = createNote(`[gone](#/missing) and [target](#/${target}) and [site](https://example.com)`);
    await openDocument(id);
    expect(screen.queryByRole("link", { name: "gone" })).toBeNull();
    expect(documentElement()!.textContent).toContain("gone (deleted)");
    expect(screen.getByRole("link", { name: "site" }).getAttribute("href")).toBe("https://example.com");
    fireEvent.click(screen.getByRole("link", { name: "target" }));
    await waitFor(() => expect(documentElement()!.textContent).toContain("target"));
    await waitFor(() => expect(documentElement()!.textContent).not.toContain("gone"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

it("turns a wrap into an idea from the document's menu", async () => {
  const id = createNote(wrappedText);
  await openDocument(id);
  fireEvent.contextMenu(screen.getByRole("button", { name: "short" }));
  fireEvent.click(await screen.findByRole("menuitem", { name: /Turn into an idea/ }));
  await waitFor(() => expect(screen.getByRole("link", { name: "short" })).toBeDefined());
  undo();
  expect(textOf(id)).toBe(wrappedText);
  expect(screen.getByRole("button", { name: "short" })).toBeDefined();
});

it.each(["document", "card"])("shortens a pasted address of a note into a link in a %s", async (place) => {
  const target = createNote("# Target [1]");
  const id = createNote("see ");
  if (place === "card") await openCardEditor(id);
  else {
    await openDocument(id);
    press("e", { code: "KeyE", ctrlKey: true });
  }
  await type(`https://levkobe.github.io/notinger/#/${target}`);
  await pauseTyping();
  expect(textOf(id)).toContain(`[Target \\[1\\]](#/${target})`);
});

it("opens an idea in place from its button only, and full screen with a double click", async () => {
  const inside = createNote("inside");
  const idea = app.perform(({ commands }) => commands.wrap([inside]));
  await waitFor(() => expect(itemElement(idea)).not.toBeNull());
  fireEvent.click(itemElement(idea));
  expect(itemElement(inside)).toBeNull();
  fireEvent.click(within(itemElement(idea)).getByRole("button", { name: "Open here" }));
  await waitFor(() => expect(itemElement(inside)).not.toBeNull());
  fireEvent.click(within(itemElement(idea)).getByRole("button", { name: "Close" }));
  fireEvent.doubleClick(itemElement(idea));
  await waitFor(() => expect(location.hash).toBe(`#/${idea}`));
});
