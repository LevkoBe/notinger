import { useMemo, useState } from "react";
import { useRows } from "../../data/data";
import { matchesIn, type Match } from "../../derived/derived";

const noMatches: readonly Match[] = [];

interface FindOptions {
  isOpen: boolean;
  canvasId: string | undefined;
  onGoTo: (noteId: string) => void;
}

export function useFind({ isOpen, canvasId, onGoTo }: FindOptions) {
  const notes = useRows("notes");
  const [pattern, setPattern] = useState<RegExp | null>(null);
  const [currentNoteId, setCurrentNoteId] = useState<string>();
  const matches = useMemo(
    () => (isOpen && pattern ? matchesIn(canvasId, notes, pattern) : noMatches),
    [isOpen, pattern, canvasId, notes],
  );
  const currentIndex = matches.findIndex(({ note }) => note.id === currentNoteId);
  const goTo = (noteId: string) => {
    setCurrentNoteId(noteId);
    onGoTo(noteId);
  };
  return { matches, currentNoteId, currentIndex: currentIndex < 0 ? undefined : currentIndex, setPattern, goTo };
}
