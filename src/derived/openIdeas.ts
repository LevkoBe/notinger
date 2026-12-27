import type { Note } from "../data/data";
import { breadcrumbOf, notesOn, pathBelow } from "./canvases";

type IsOpen = (id: string) => boolean;

function ideasOn(canvasId: string, notes: readonly Note[]): Note[] {
  return notesOn(canvasId, notes).filter(({ kind }) => kind === "idea");
}

export function nextIdeasToOpen(ideas: readonly Note[], notes: readonly Note[], isOpen: IsOpen): string[] {
  return ideas.flatMap((idea) => (isOpen(idea.id) ? nextIdeasToOpen(ideasOn(idea.id, notes), notes, isOpen) : [idea.id]));
}

export function nearestShownCanvas(
  canvasId: string | undefined,
  screenCanvasId: string | undefined,
  notes: readonly Note[],
  isOpen: IsOpen,
): string | undefined {
  const ideaIds = pathBelow(screenCanvasId, breadcrumbOf(notes, canvasId)).map(({ id }) => id);
  const firstClosedIndex = ideaIds.findIndex((id) => !isOpen(id));
  const shownIds = firstClosedIndex < 0 ? ideaIds : ideaIds.slice(0, firstClosedIndex);
  return shownIds[shownIds.length - 1] ?? screenCanvasId;
}
