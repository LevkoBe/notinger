import type { ItemEntry, Shortcut } from "@levkobe/c7one-dev";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NotebookCommands } from "../../../commands/commands";
import type { Note } from "../../../data/data";
import { translators } from "../../../i18n/i18n";
import { CanvasEntries, type Translate } from "../canvasEntries";
import type { CanvasScreen } from "../canvasScreen";

function noteOf(id: string, kind: Note["kind"], parentId?: string): Note {
  return { id, kind, text: id, parentId, x: 0, y: 0, width: undefined, names: undefined };
}

const notes = [
  { ...noteOf("a", "note"), text: 'one :wrap[two :wrap[three]{#in summary="i"}]{#out summary="o"}' },
  noteOf("b", "note"),
  noteOf("outer", "idea"),
  noteOf("inner", "idea", "outer"),
  noteOf("other", "idea"),
];
const wrap = vi.fn(() => "new idea");
const duplicate = vi.fn(() => ["copy"]);
const open = vi.fn();
const close = vi.fn();
const setOpenIds = vi.fn();
const enter = vi.fn();
const select = vi.fn();
const editNote = vi.fn();
const view = { zoomIn: vi.fn(), zoomOut: vi.fn(), fit: vi.fn(), reveal: vi.fn(), focus: vi.fn(), centre: () => ({ x: 0, y: 0 }) };
beforeEach(() => vi.clearAllMocks());

function press(shortcut: Shortcut, { selectedIds = [] as string[], openIds = [] as string[], openWrapIds = [] as string[], canvasId = undefined as string | undefined }) {
  const screen: Partial<CanvasScreen> = {
    screenCanvasId: undefined,
    notes,
    links: [],
    commands: { wrap, duplicate } as Partial<NotebookCommands> as NotebookCommands,
    openIdeas: { peekSizeByIdea: Object.fromEntries(openIds.map((id) => [id, { width: 480, height: 380 }])), isOpen: (id) => openIds.includes(id), open, close, resizePeek: vi.fn() },
    openWraps: { openIdsIn: () => openWrapIds, setOpenIds },
    select,
    editNote,
    enter,
    viewByCanvas: new Map([[canvasId, view], [undefined, view]]),
  };
  const entries = new CanvasEntries(screen as CanvasScreen, translators.en.t as Translate, { canvasId, selectedIds }).all;
  const entry = entries.find((candidate) => typeof candidate === "object" && "shortcut" in candidate && candidate.shortcut === shortcut);
  const { disabled, onSelect } = entry as ItemEntry;
  if (!disabled) onSelect?.();
}

describe("Ctrl + −", () => {
  it.each([[["a"]], [["a", "b"]], [["a", "other"]], [["outer", "other"]]])("wraps %j, then edits the summary", (selectedIds) => {
    press("Ctrl+-", { selectedIds });
    expect(wrap).toHaveBeenCalledExactlyOnceWith(selectedIds, expect.any(String));
    expect(editNote).toHaveBeenCalledWith({ id: "new idea", mergeKey: expect.any(String) });
    expect(close).not.toHaveBeenCalled();
  });

  it("closes the open idea instead of wrapping", () => {
    press("Ctrl+-", { selectedIds: ["a", "outer"], openIds: ["outer"] });
    expect(close).toHaveBeenCalledExactlyOnceWith(["outer"]);
    expect(wrap).not.toHaveBeenCalled();
  });

  it("leaves one closed idea as it is", () => {
    press("Ctrl+-", { selectedIds: ["outer"] });
    expect(wrap).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
  });

  it("zooms out with nothing selected", () => {
    press("Ctrl+-", {});
    expect(view.zoomOut).toHaveBeenCalledOnce();
  });
});

describe("Ctrl + +", () => {
  it("opens the next level, and with Shift every level", () => {
    press("Ctrl++", { selectedIds: ["outer"], openIds: ["outer"] });
    expect(open).toHaveBeenLastCalledWith(["inner"]);
    press("Ctrl+Shift++", { selectedIds: ["outer"] });
    expect(open).toHaveBeenLastCalledWith(["outer", "inner"]);
    press("Ctrl+Shift++", {});
    expect(open).toHaveBeenLastCalledWith(["outer", "inner", "other"]);
  });
});

describe("the wraps of the selected cards", () => {
  it("open and close together with the ideas", () => {
    press("Ctrl+Shift++", { selectedIds: ["a", "b"] });
    expect(setOpenIds).toHaveBeenLastCalledWith({ a: ["out", "in"] });
    press("Ctrl+Shift+-", { selectedIds: ["a", "b"], openWrapIds: ["in"] });
    expect(setOpenIds).toHaveBeenLastCalledWith({ a: [] });
  });

  it("change nothing when they are as asked already", () => {
    press("Ctrl+Shift++", { selectedIds: ["a"], openWrapIds: ["in", "out"] });
    press("Ctrl+Shift+-", { selectedIds: ["a"] });
    press("Ctrl+Shift++", { selectedIds: ["b"] });
    expect(setOpenIds).not.toHaveBeenCalled();
  });
});

it("Enter opens a note or an idea", () => {
  press("Enter", { selectedIds: ["a"] });
  expect(enter).toHaveBeenLastCalledWith("a");
  press("Enter", { selectedIds: ["outer"] });
  expect(enter).toHaveBeenLastCalledWith("outer");
});

it("Enter opens the idea whose preview is used, when nothing in it is selected", () => {
  press("Enter", { canvasId: "outer", openIds: ["outer"] });
  expect(enter).toHaveBeenCalledExactlyOnceWith("outer");
});

it("Ctrl + D duplicates the selection and selects the copy", () => {
  press("Ctrl+D", { selectedIds: ["a", "b"] });
  expect(duplicate).toHaveBeenCalledExactlyOnceWith(["a", "b"], { x: 30, y: 30 });
  expect(select).toHaveBeenLastCalledWith(undefined, ["copy"]);
  press("Ctrl+D", { selectedIds: ["outer"], openIds: ["outer"] });
  expect(duplicate).toHaveBeenLastCalledWith(["outer"], { x: 510, y: 0 });
});

describe("Esc", () => {
  it("clears the selection first, then selects the idea and leaves its preview open", () => {
    press("Esc", { selectedIds: ["a"] });
    expect(select).toHaveBeenLastCalledWith(undefined, []);
    press("Esc", { canvasId: "outer", openIds: ["outer"] });
    expect(view.focus).toHaveBeenCalledExactlyOnceWith("outer");
    expect(select).toHaveBeenLastCalledWith(undefined, ["outer"]);
    expect(close).not.toHaveBeenCalled();
    expect(enter).not.toHaveBeenCalled();
  });
});
