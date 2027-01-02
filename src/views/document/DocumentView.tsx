import { Suspense } from "react";
import { Box, useShortcuts, type WrapRange } from "@levkobe/c7one-dev";
import { Lightbulb } from "lucide-react";
import { useNotebookCommands } from "../../commands/commands";
import type { Note } from "../../data/data";
import { useI18n } from "../../i18n/i18n";
import type { FindOpening } from "../find/find";
import { useFolds } from "../folds/folds";
import { CanvasOfNoteContext, useSuggestedNames } from "../formulas/formulas";
import { useShortNoteLinks } from "../ideaLinks/ideaLinks";
import { LazyMarkdownDocument } from "../markdownEditorChunk";
import { noteComponents } from "../noteComponents";
import { useEditingSession } from "../useEditingSession";

interface DocumentViewProps extends FindOpening {
  note: Note;
  onLeave: () => void;
}

export function DocumentView({ note: { id, text: storedText, parentId }, onLeave, isFindOpen, onFindOpenChange }: DocumentViewProps) {
  const { t } = useI18n();
  const commands = useNotebookCommands();
  const { openWraps } = useFolds();
  const suggestedNames = useSuggestedNames(parentId);
  const withShortNoteLinks = useShortNoteLinks();
  const { text, changeText, saveNow, finish } = useEditingSession({
    storedText,
    save: (editedText, mergeKey) => commands.edit(id, editedText, mergeKey),
  });
  useShortcuts([{ label: t("canvas.goUp"), shortcut: "Esc", onSelect: onLeave }]);

  const wrapMenu = (wrap: WrapRange) => [
    { label: t("wrap.turnIntoIdea"), icon: Lightbulb, onSelect: () => commands.turnWrapIntoIdea(id, wrap.id) },
  ];
  return (
    <Box width="fill" height="fill" onBlur={saveNow} className="p-3">
      <Suspense>
        <CanvasOfNoteContext value={parentId}>
          <LazyMarkdownDocument
            value={text}
            onValueChange={changeText}
            onModeChange={finish}
            openWrapIds={openWraps.openIdsIn(id)}
            onOpenWrapIdsChange={(openIds) => openWraps.setOpenIds({ [id]: openIds })}
            wrapMenu={wrapMenu}
            components={noteComponents}
            formulaNames={suggestedNames}
            transformPastedText={withShortNoteLinks}
            isFindOpen={isFindOpen}
            onFindOpenChange={onFindOpenChange}
          />
        </CanvasOfNoteContext>
      </Suspense>
    </Box>
  );
}
