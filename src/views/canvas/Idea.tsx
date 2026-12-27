import type { MouseEvent, ReactNode } from "react";
import { Box, DraftTextInput, Icon, IconButton, Label, Quantity } from "@levkobe/c7one-dev";
import { LogIn, StickyNote, X } from "lucide-react";
import type { Note } from "../../data/data";
import { largestCardSteps, notesOn } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import { isPlainClick } from "../isPlainClick";
import { useCanvasScreen } from "./canvasScreen";

function Summary({ idea: { id, text } }: { idea: Note }) {
  const { t } = useI18n();
  const { commands, editedNote, editNote } = useCanvasScreen();
  if (id !== editedNote?.id) return <Label className="min-w-0 break-words">{text || t("idea.untitled")}</Label>;
  return (
    <DraftTextInput
      aria-label={t("idea.summary")}
      placeholder={t("idea.summary")}
      initialText={text}
      onCommit={(summary) => {
        commands.edit(id, summary, editedNote.mergeKey);
        editNote(undefined);
      }}
      onCancel={() => editNote(undefined)}
    />
  );
}

export function IdeaTag({ idea }: { idea: Note }) {
  const { t, tn } = useI18n();
  const { notes, openIdeas, editedNote } = useCanvasScreen();
  const contentCount = notesOn(idea.id, notes).length;
  const openPeek = (event: MouseEvent) => {
    if (isPlainClick(event) && editedNote?.id !== idea.id) openIdeas.open([idea.id]);
  };
  return (
    <Box
      flow="row"
      width={idea.width === undefined ? `${largestCardSteps}-` : "fill"}
      title={t("idea.open")}
      onClick={openPeek}
      className="cursor-pointer c7-align gap-3 px-3 py-2"
    >
      <Summary idea={idea} />
      <Quantity
        amount={contentCount}
        unit={<Icon icon={StickyNote} />}
        aria-label={tn("idea.contentCount", contentCount)}
        className="text-xs text-fg-muted"
      />
    </Box>
  );
}

export function IdeaPeek({ idea, children }: { idea: Note; children: ReactNode }) {
  const { t } = useI18n();
  const { openIdeas, enter } = useCanvasScreen();
  return (
    <Box width="fill" className="gap-2 p-2">
      <Box flow="row" width="fill" className="c7-align gap-1">
        <Box width="fill" className="px-1">
          <Summary idea={idea} />
        </Box>
        <IconButton icon={LogIn} label={t("idea.enter")} onClick={() => enter(idea.id)} />
        <IconButton icon={X} label={t("idea.close")} onClick={() => openIdeas.close([idea.id])} />
      </Box>
      <Box width="fill" height={80}>
        {children}
      </Box>
    </Box>
  );
}
