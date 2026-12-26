import { memo } from "react";
import { Box, DraftTextarea, Markdown } from "@levkobe/c7one-dev";
import type { Note } from "../../data/data";
import { useI18n } from "../../i18n/i18n";
import { useCanvasScreen } from "./canvasScreen";

const NoteText = memo(function NoteText({ text }: { text: string }) {
  return (
    <Box width="fill" height="80-" className="c7-fade-overflow p-3">
      <Markdown>{text}</Markdown>
    </Box>
  );
});

export function NoteCard({ note: { id, text } }: { note: Note }) {
  const { t } = useI18n();
  const { commands, draftNote, finishDraft, editedNote, editNote } = useCanvasScreen();
  const isDraft = id === draftNote?.id;
  if (!isDraft && id !== editedNote?.id) return <NoteText text={text} />;

  const saveText = (editedText: string) => {
    editNote(undefined);
    if (editedText) commands.edit(id, editedText);
    else commands.delete({ noteIds: [id] });
  };
  return (
    <Box width="fill" className="p-1">
      <DraftTextarea
        aria-label={t("note.text")}
        initialText={text}
        onCommit={isDraft ? finishDraft : saveText}
        onCancel={() => (isDraft ? finishDraft("") : editNote(undefined))}
      />
    </Box>
  );
}
