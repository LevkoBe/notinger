import { memo, Suspense, useRef, type FocusEvent, type KeyboardEvent } from "react";
import { Box, Label, Markdown } from "@levkobe/c7one-dev";
import { useRow, type Note } from "../../data/data";
import { largestCardSteps } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import type { OpenWraps } from "../folds/folds";
import { CanvasOfNoteContext, useSuggestedNames } from "../formulas/formulas";
import { useShortNoteLinks } from "../ideaLinks/ideaLinks";
import { LazyMarkdownEditor } from "../markdownEditorChunk";
import { noteComponents } from "../noteComponents";
import { useEditingSession } from "../useEditingSession";
import { useCanvasScreen } from "./canvasScreen";

interface NoteTextProps {
  id: string;
  text: string;
  openWrapIds: readonly string[];
  setOpenWrapIds: OpenWraps["setOpenIds"];
}

const NoteText = memo(function NoteText({ id, text, openWrapIds, setOpenWrapIds }: NoteTextProps) {
  const { t } = useI18n();
  return (
    <Box width="fill" height={`${largestCardSteps}-`} className="c7-fade-overflow p-3">
      {text.trim() === "" ? (
        <Label className="text-fg-muted">{t("note.empty")}</Label>
      ) : (
        <Markdown
          openWrapIds={openWrapIds}
          onOpenWrapIdsChange={(openIds) => setOpenWrapIds({ [id]: openIds })}
          components={noteComponents}
        >
          {text}
        </Markdown>
      )}
    </Box>
  );
});

function ShownNote({ note: { id, text, parentId } }: { note: Note }) {
  const { openWraps } = useCanvasScreen();
  return (
    <CanvasOfNoteContext value={parentId}>
      <NoteText id={id} text={text} openWrapIds={openWraps.openIdsIn(id)} setOpenWrapIds={openWraps.setOpenIds} />
    </CanvasOfNoteContext>
  );
}

function isLeavingOnlyTheWindow({ target }: FocusEvent): boolean {
  return document.activeElement === target;
}

interface EditedNoteProps {
  note: Note;
  save: (text: string, mergeKey: string) => void;
  onFinish: (text: string, mergeKey: string | undefined) => void;
}

function EditedNote({ note, save, onFinish }: EditedNoteProps) {
  const { t } = useI18n();
  const isFinishedRef = useRef(false);
  const suggestedNames = useSuggestedNames(note.parentId);
  const withShortNoteLinks = useShortNoteLinks();
  const { text, changeText, saveNow, finish } = useEditingSession({ storedText: note.text, save });

  const finishOnce = () => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;
    onFinish(text, finish());
  };
  const finishOnLeaving = (event: FocusEvent) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    if (isLeavingOnlyTheWindow(event)) saveNow();
    else finishOnce();
  };
  const finishByKey = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
    event.preventDefault();
    finishOnce();
  };
  return (
    <Suspense fallback={<ShownNote note={note} />}>
      <Box width="fill" onBlur={finishOnLeaving} onKeyDown={finishByKey} className="p-3">
        <LazyMarkdownEditor
          autoFocus
          hasToolbar={false}
          aria-label={t("note.text")}
          value={text}
          onValueChange={changeText}
          formulaNames={suggestedNames}
          transformPastedText={withShortNoteLinks}
        />
      </Box>
    </Suspense>
  );
}

export function NoteCard({ note }: { note: Note }) {
  const { commands, draft, saveDraft, finishDraft, editedNote, editNote } = useCanvasScreen();
  const storedNote = useRow("notes", note.id);
  if (note.id === draft?.note.id) return <EditedNote note={draft.note} save={saveDraft} onFinish={finishDraft} />;
  if (note.id !== editedNote?.id) return <ShownNote note={note} />;

  const stopEditing = (text: string, mergeKey: string | undefined) => {
    editNote(undefined);
    if (text.trim() === "") commands.delete({ noteIds: [note.id], mergeKey });
  };
  return <EditedNote note={storedNote ?? note} save={(text, mergeKey) => commands.edit(note.id, text, mergeKey)} onFinish={stopEditing} />;
}
