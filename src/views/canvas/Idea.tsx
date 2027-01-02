import type { ReactNode } from "react";
import { Box, Icon, IconButton, Quantity } from "@levkobe/c7one-dev";
import { Maximize2, StickyNote, UnfoldVertical, X } from "lucide-react";
import type { Note } from "../../data/data";
import { largestCardSteps, notesOn } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import { useCanvasScreen } from "./canvasScreen";
import { Summary } from "./Summary";

function IdeaSummary({ idea }: { idea: Note }) {
  const { t } = useI18n();
  return <Summary note={idea} fieldLabel={t("idea.summary")} untitled={t("idea.untitled")} />;
}

export function IdeaTag({ idea }: { idea: Note }) {
  const { t, tn } = useI18n();
  const { notes, openIdeas } = useCanvasScreen();
  const contentCount = notesOn(idea.id, notes).length;
  return (
    <Box
      flow="row"
      width={idea.width === undefined ? `${largestCardSteps}-` : "fill"}
      className="c7-align gap-2 py-1 pl-3 pr-1"
    >
      <IdeaSummary idea={idea} />
      <Quantity
        amount={contentCount}
        unit={<Icon icon={StickyNote} />}
        aria-label={tn("idea.contentCount", contentCount)}
        className="text-xs text-fg-muted"
      />
      <IconButton icon={UnfoldVertical} label={t("idea.open")} onClick={() => openIdeas.open([idea.id])} />
    </Box>
  );
}

export function IdeaPeek({ idea, children }: { idea: Note; children: ReactNode }) {
  const { t } = useI18n();
  const { openIdeas, enter } = useCanvasScreen();
  return (
    <Box width="fill" height="fill" className="gap-2 p-2">
      <Box flow="row" width="fill" className="c7-align gap-1">
        <Box width="fill" className="px-1">
          <IdeaSummary idea={idea} />
        </Box>
        <IconButton icon={Maximize2} label={t("idea.enter")} onClick={() => enter(idea.id)} />
        <IconButton icon={X} label={t("idea.close")} onClick={() => openIdeas.close([idea.id])} />
      </Box>
      <Box width="fill" height="fill">
        {children}
      </Box>
    </Box>
  );
}
