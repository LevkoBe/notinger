import { Box, Button, Modal } from "@levkobe/c7one-dev";
import { useRow } from "../data/data";
import { useI18n } from "../i18n/i18n";
import { CanvasScreenView } from "./canvas/canvas";
import { HistoryButtons } from "./HistoryButtons";
import { useNoteTitle } from "./useNoteTitle";

interface IdeaPeekModalProps {
  ideaId: string | undefined;
  onClose: () => void;
  onEnter: (id: string | undefined) => void;
}

export function IdeaPeekModal({ ideaId, onClose, onEnter }: IdeaPeekModalProps) {
  const { t } = useI18n();
  const noteTitle = useNoteTitle();
  const idea = useRow("notes", ideaId);
  return (
    <Modal
      open={idea !== undefined}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={idea && noteTitle(idea)}
      maxWidth="72rem"
      footer={
        <>
          <HistoryButtons />
          <Button className="ml-auto" onClick={() => onEnter(ideaId)}>
            {t("idea.enter")}
          </Button>
        </>
      }
    >
      <Box width="fill" height="70vh">
        <CanvasScreenView key={ideaId} canvasId={ideaId} onEnter={onEnter} />
      </Box>
    </Modal>
  );
}
