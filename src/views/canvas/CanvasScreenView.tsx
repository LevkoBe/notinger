import { useEffect } from "react";
import { useShortcuts } from "@levkobe/c7one-dev";
import { useI18n } from "../../i18n/i18n";
import { CanvasEntries, entriesKeepingBrowserZoom } from "./canvasEntries";
import { CanvasScreenContext, type CanvasScreen } from "./canvasScreen";
import { CanvasView } from "./CanvasView";
import { LinkLabelDialog } from "./LinkLabelDialog";
import { useCanvasScreenState } from "./useCanvasScreenState";

interface CanvasScreenViewProps {
  canvasId: string | undefined;
  addressedNoteId: string | undefined;
  onEnter: CanvasScreen["enter"];
}

export function CanvasScreenView({ canvasId, addressedNoteId, onEnter }: CanvasScreenViewProps) {
  const { t } = useI18n();
  const screen = useCanvasScreenState({ screenCanvasId: canvasId, enter: onEnter });
  const { selection, select, viewByCanvas, links, labelledLinkId, labelLink, commands } = screen;

  useShortcuts([...new CanvasEntries(screen, t, selection).all, ...entriesKeepingBrowserZoom]);
  useEffect(() => {
    if (!addressedNoteId) return;
    select(canvasId, [addressedNoteId]);
    viewByCanvas.get(canvasId)?.reveal(addressedNoteId);
  }, [addressedNoteId]);

  const labelledLink = links.find(({ id }) => id === labelledLinkId);
  return (
    <CanvasScreenContext.Provider value={screen}>
      <CanvasView canvasId={canvasId} />
      {labelledLink && (
        <LinkLabelDialog
          link={labelledLink}
          onSave={(label) => commands.labelLink(labelledLink.id, label)}
          onClose={() => labelLink(undefined)}
        />
      )}
    </CanvasScreenContext.Provider>
  );
}
