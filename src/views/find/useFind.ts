import { useMemo, useState } from "react";
import { useRows } from "../../data/data";
import { matchesIn, recordTextByDatabaseOf, type Match } from "../../derived/derived";

const noMatches: readonly Match[] = [];

interface FindOptions {
  isOpen: boolean;
  canvasId: string | undefined;
  onGoTo: (noteId: string) => void;
}

export function useFind({ isOpen, canvasId, onGoTo }: FindOptions) {
  const notes = useRows("notes");
  const columns = useRows("columns");
  const records = useRows("records");
  const [pattern, setPattern] = useState<RegExp | null>(null);
  const [currentNoteId, setCurrentNoteId] = useState<string>();
  const matches = useMemo(
    () =>
      isOpen && pattern
        ? matchesIn(canvasId, { notes, recordTextByDatabase: recordTextByDatabaseOf(columns, records) }, pattern)
        : noMatches,
    [isOpen, pattern, canvasId, notes, columns, records],
  );
  const currentIndex = matches.findIndex(({ note }) => note.id === currentNoteId);
  const goTo = (noteId: string) => {
    setCurrentNoteId(noteId);
    onGoTo(noteId);
  };
  return { matches, currentNoteId, currentIndex: currentIndex < 0 ? undefined : currentIndex, setPattern, goTo };
}
