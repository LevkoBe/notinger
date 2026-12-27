import { createContext, useContext } from "react";
import type { Point, WhiteboardView } from "@levkobe/c7one-dev/whiteboard";
import type { NotebookCommands } from "../../commands/commands";
import type { Link, Note } from "../../data/data";
import type { OpenIdeas } from "./useOpenIdeas";

export interface CanvasSelection {
  canvasId: string | undefined;
  selectedIds: readonly string[];
}

export interface EditedNote {
  id: string;
  mergeKey?: string;
}

export interface CanvasScreen {
  screenCanvasId: string | undefined;
  notes: readonly Note[];
  links: readonly Link[];
  commands: NotebookCommands;
  openIdeas: OpenIdeas;
  selection: CanvasSelection;
  select: (canvasId: string | undefined, selectedIds: readonly string[]) => void;
  draftNote: Note | undefined;
  startNote: (canvasId: string | undefined, at: Point) => void;
  finishDraft: (text: string) => void;
  editedNote: EditedNote | undefined;
  editNote: (note: EditedNote | undefined) => void;
  labelledLinkId: string | undefined;
  labelLink: (linkId: string | undefined) => void;
  copy: (ids: readonly string[]) => string;
  cut: (ids: readonly string[]) => string;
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
