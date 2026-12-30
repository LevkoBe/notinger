import { DraftTextInput, Label } from "@levkobe/c7one-dev";
import type { Note } from "../../data/data";
import { useCanvasScreen } from "./canvasScreen";

interface SummaryProps {
  note: Note;
  fieldLabel: string;
  untitled: string;
}

export function Summary({ note: { id, text }, fieldLabel, untitled }: SummaryProps) {
  const { commands, editedNote, editNote } = useCanvasScreen();
  if (id !== editedNote?.id) return <Label className="min-w-0 break-words">{text || untitled}</Label>;
  return (
    <DraftTextInput
      aria-label={fieldLabel}
      placeholder={fieldLabel}
      initialText={text}
      onCommit={(summary) => {
        commands.edit(id, summary, editedNote.mergeKey);
        editNote(undefined);
      }}
      onCancel={() => editNote(undefined)}
    />
  );
}
