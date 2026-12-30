import type { Point } from "@levkobe/c7one-dev/whiteboard";
import type { Note } from "../data/data";

interface Area extends Point {
  width: number;
  height: number;
}

export const newNoteWidth = 260;
export const newDatabaseWidth = 480;
export const largestCardSteps = 80;
const stepPx = 4;
const borderPx = 10;
const largestCard = largestCardSteps * stepPx + borderPx;
const ideaHeight = 80;
const gap = 40;

function areaOf({ kind, x, y, width }: Note): Area {
  return kind === "idea"
    ? { x, y, width: width ?? largestCard, height: ideaHeight }
    : { x, y, width: width ?? newNoteWidth, height: largestCard };
}

function overlaps(area: Area, otherArea: Area): boolean {
  return (
    area.x < otherArea.x + otherArea.width &&
    otherArea.x < area.x + area.width &&
    area.y < otherArea.y + otherArea.height &&
    otherArea.y < area.y + area.height
  );
}

export function freePlaceOn(notesOnCanvas: readonly Note[]): Point {
  const [rightmostNote] = [...notesOnCanvas].sort((note, otherNote) => otherNote.x - note.x);
  return rightmostNote ? freePlaceRightOf(rightmostNote, notesOnCanvas) : { x: 0, y: 0 };
}

export function freePlaceRightOf(note: Note, notesOnSameCanvas: readonly Note[]): Point {
  const takenAreas = notesOnSameCanvas.map(areaOf);
  const { x, y, width } = areaOf(note);
  const area = { x: x + width + gap, y, width: largestCard, height: ideaHeight };
  for (;;) {
    const obstacle = takenAreas.find((takenArea) => overlaps(area, takenArea));
    if (!obstacle) return { x: area.x, y: area.y };
    area.y = obstacle.y + obstacle.height + gap;
  }
}
