import { FindBar, Menu, type ItemEntry } from "@levkobe/c7one-dev";
import type { Match } from "../../derived/derived";
import { useNoteTitle } from "../useNoteTitle";
import { useFind } from "./useFind";

interface FindPanelProps {
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
  isAboveCanvas: boolean;
  canvasId: string | undefined;
  onGoTo: (noteId: string) => void;
}

export function FindPanel({ open, onOpenChange, isAboveCanvas, canvasId, onGoTo }: FindPanelProps) {
  const noteTitle = useNoteTitle();
  const { matches, currentNoteId, currentIndex, setPattern, goTo } = useFind({ isOpen: open, canvasId, onGoTo });
  const entryOf = ({ note, path }: Match): ItemEntry => ({
    value: note.id,
    label: noteTitle(note),
    description: path.map(noteTitle).join(" › ") || undefined,
  });
  return (
    <FindBar
      open={open}
      onOpenChange={onOpenChange}
      matchCount={matches.length}
      currentIndex={currentIndex}
      onCurrentIndexChange={(index) => goTo(matches[index].note.id)}
      onPatternChange={setPattern}
      framed={false}
      width={isAboveCanvas ? "fill" : 80}
      height={isAboveCanvas ? "content" : "fill"}
      className={isAboveCanvas ? "order-first c7-border-b" : "c7-border-l"}
    >
      {matches.length > 0 && (
        <Menu
          items={matches.map(entryOf)}
          value={currentNoteId ?? ""}
          onSelect={goTo}
          framed={false}
          width="fill"
          height={isAboveCanvas ? "40-" : "fill"}
        />
      )}
    </FindBar>
  );
}
