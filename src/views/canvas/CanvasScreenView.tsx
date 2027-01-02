import { useEffect, useImperativeHandle, type Ref } from "react";
import { useShortcuts } from "@levkobe/c7one-dev";
import { useI18n } from "../../i18n/i18n";
import { NamesDialog } from "../formulas/formulas";
import { CanvasEntries, entriesBlockingBrowserShortcuts } from "./canvasEntries";
import { CanvasScreenContext, type CanvasScreen } from "./canvasScreen";
import { CanvasView } from "./CanvasView";
import { LinkLabelDialog } from "./LinkLabelDialog";
import { useCanvasScreenState } from "./useCanvasScreenState";

export type CanvasScreenHandle = Pick<CanvasScreen, "goTo">;

interface CanvasScreenViewProps {
  canvasId: string | undefined;
  noteToShowId?: string;
  onEnter: CanvasScreen["enter"];
  screenRef?: Ref<CanvasScreenHandle>;
}

export function CanvasScreenView({ canvasId, noteToShowId, onEnter, screenRef }: CanvasScreenViewProps) {
  const { t } = useI18n();
  const screen = useCanvasScreenState({ screenCanvasId: canvasId, enter: onEnter });
  const { selection, goTo, links, labelledLinkId, labelLink, listedNames, listNames, enter, commands } = screen;

  useShortcuts(() => [...new CanvasEntries(screen, t, selection).all, ...entriesBlockingBrowserShortcuts]);
  useImperativeHandle(screenRef, () => ({ goTo }));
  useEffect(() => {
    if (noteToShowId) goTo(noteToShowId);
  }, [noteToShowId]);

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
      {listedNames && (
        <NamesDialog canvasId={listedNames.canvasId} onEnter={enter} onClose={() => listNames(undefined)} />
      )}
    </CanvasScreenContext.Provider>
  );
}
