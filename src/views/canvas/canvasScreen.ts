import { createContext, useContext } from "react";
import type { ClipboardContent } from "@levkobe/c7one-dev";
import type { Point, WhiteboardView } from "@levkobe/c7one-dev/whiteboard";
import type { NotebookCommands } from "../../commands/commands";
import type { Link, Note } from "../../data/data";
import type { Folds } from "../folds/folds";

export interface CanvasSelection {
  canvasId: string | undefined;
  selectedIds: readonly string[];
}

export interface EditedNote {
  id: string;
  mergeKey?: string;
}

export interface DraftNote {
  note: Note;
  savedId?: string;
}

export interface ListedNames {
  canvasId: string | undefined;
}

export interface CanvasScreen extends Folds {
  screenCanvasId: string | undefined;
  notes: readonly Note[];
  links: readonly Link[];
  commands: NotebookCommands;
  selection: CanvasSelection;
  select: (canvasId: string | undefined, selectedIds: readonly string[]) => void;
  draft: DraftNote | undefined;
  startNote: (canvasId: string | undefined, at: Point) => void;
  startDatabase: (canvasId: string | undefined, at: Point) => void;
  saveDraft: (text: string, mergeKey: string) => void;
  finishDraft: (text: string, mergeKey: string | undefined) => void;
  editedNote: EditedNote | undefined;
  editNote: (note: EditedNote | undefined) => void;
  labelledLinkId: string | undefined;
  labelLink: (linkId: string | undefined) => void;
  listedNames: ListedNames | undefined;
  listNames: (names: ListedNames | undefined) => void;
  copy: (ids: readonly string[]) => ClipboardContent;
  cut: (ids: readonly string[]) => ClipboardContent;
  paste: (canvasId: string | undefined, text: string, at: Point) => void;
  goTo: (noteId: string) => void;
  enter: (canvasId: string | undefined) => void;
  viewByCanvas: Map<string | undefined, WhiteboardView>;
}

export const CanvasScreenContext = createContext<CanvasScreen | null>(null);

export function useCanvasScreen(): CanvasScreen {
  const screen = useContext(CanvasScreenContext);
  if (!screen) throw new Error("Canvases must be rendered inside a CanvasScreenView.");
  return screen;
}
