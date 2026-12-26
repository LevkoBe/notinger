import type { ItemEntry, Shortcut } from "@levkobe/c7one-dev";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NotebookCommands } from "../../../commands/commands";
import type { Note } from "../../../data/data";
import { translators } from "../../../i18n/i18n";
import { CanvasEntries, type Translate } from "../canvasEntries";
import type { CanvasScreen } from "../canvasScreen";

function noteOf(id: string, kind: Note["kind"], parentId?: string): Note {
  return { id, kind, text: id, parentId, x: 0, y: 0, width: undefined };
}

const notes = [
  noteOf("a", "note"),
  noteOf("b", "note"),
  noteOf("outer", "idea"),
  noteOf("inner", "idea", "outer"),
  noteOf("other", "idea"),
];
const wrap = vi.fn(() => "new idea");
const open = vi.fn();
const close = vi.fn();
const enter = vi.fn();
const select = vi.fn();
const editNote = vi.fn();
const view = { zoomIn: vi.fn(), zoomOut: vi.fn(), fit: vi.fn(), reveal: vi.fn(), centre: () => ({ x: 0, y: 0 }) };
beforeEach(() => vi.clearAllMocks());

function press(shortcut: Shortcut, { selectedIds = [] as string[], openIds = [] as string[], canvasId = undefined as string | undefined }) {
  const screen: Partial<CanvasScreen> = {
    screenCanvasId: undefined,
    notes,
    links: [],
    commands: { wrap } as Partial<NotebookCommands> as NotebookCommands,
    openIdeas: { peekWidthByIdea: {}, isOpen: (id) => openIds.includes(id), open, close, resizePeek: vi.fn() },
    select,
    editNote,
    enter,
    viewByCanvas: new Map([[canvasId, view]]),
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

describe("Esc", () => {
  it("clears the selection first, then goes up one level", () => {
    press("Esc", { selectedIds: ["a"] });
    expect(select).toHaveBeenLastCalledWith(undefined, []);
    press("Esc", { canvasId: "outer", openIds: ["outer"] });
    expect(close).toHaveBeenCalledExactlyOnceWith(["outer"]);
    expect(enter).not.toHaveBeenCalled();
  });
});
