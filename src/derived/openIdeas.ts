import type { Note } from "../data/data";
import { breadcrumbOf, notesOn } from "./canvases";
import { contentIdsOf } from "./contents";

type IsOpen = (id: string) => boolean;

function ideasOn(canvasId: string, notes: readonly Note[]): Note[] {
  return notesOn(canvasId, notes).filter(({ kind }) => kind === "idea");
}

export function nextIdeasToOpen(ideas: readonly Note[], notes: readonly Note[], isOpen: IsOpen): string[] {
  return ideas.flatMap((idea) => (isOpen(idea.id) ? nextIdeasToOpen(ideasOn(idea.id, notes), notes, isOpen) : [idea.id]));
}

export function everyIdeaIn(ids: readonly string[], notes: readonly Note[]): string[] {
  const contentIds = contentIdsOf(ids, notes);
  return notes.filter(({ id, kind }) => kind === "idea" && contentIds.has(id)).map(({ id }) => id);
}

export function nearestShownCanvas(
  canvasId: string | undefined,
  screenCanvasId: string | undefined,
  notes: readonly Note[],
  isOpen: IsOpen,
): string | undefined {
  const path = breadcrumbOf(notes, canvasId).map(({ id }) => id);
  const ideaIds = screenCanvasId === undefined ? path : path.slice(path.indexOf(screenCanvasId) + 1);
  const firstClosedIndex = ideaIds.findIndex((id) => !isOpen(id));
  const shownIds = firstClosedIndex < 0 ? ideaIds : ideaIds.slice(0, firstClosedIndex);
  return shownIds[shownIds.length - 1] ?? screenCanvasId;
}
