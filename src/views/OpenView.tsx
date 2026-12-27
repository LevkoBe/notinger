import { useRef } from "react";
import { Box, EmptyMessage, useHashRoute, useIsMobile } from "@levkobe/c7one-dev";
import { useDataStatus, useIsLoaded, useRow } from "../data/data";
import { useI18n } from "../i18n/i18n";
import { CanvasScreenView, type CanvasScreenHandle } from "./canvas/canvas";
import { FindPanel } from "./find/find";

function OpenFailure() {
  const { t } = useI18n();
  if (useDataStatus() !== "error") return null;
  return (
    <Box width="fill" height="fill" className="c7-center">
      <EmptyMessage message={t("data.openFailed")} />
    </Box>
  );
}

function UnknownAddress() {
  const { t } = useI18n();
  return (
    <Box width="fill" height="fill" className="c7-center gap-2">
      <EmptyMessage message={t("canvas.notFound")} />
      <a href="#/" className="c7-link text-sm">
        {t("canvas.goToFirst")}
      </a>
    </Box>
  );
}

interface OpenViewProps {
  isFindOpen: boolean;
  onFindOpenChange: (isOpen: boolean) => void;
}

function OpenCanvas({ isFindOpen, onFindOpenChange }: OpenViewProps) {
  const screenRef = useRef<CanvasScreenHandle>(null);
  const [id, navigate] = useHashRoute();
  const isMobile = useIsMobile();
  const addressed = useRow("notes", id);
  if (id && !addressed) return <UnknownAddress />;
  const canvasId = addressed?.kind === "note" ? addressed.parentId : addressed?.id;
  return (
    <Box flow={isMobile ? "column" : "row"} width="fill" height="fill">
      <CanvasScreenView
        key={canvasId}
        screenRef={screenRef}
        canvasId={canvasId}
        addressedNoteId={addressed?.kind === "note" ? addressed.id : undefined}
        onEnter={(enteredId) => navigate(enteredId ?? "")}
      />
      <FindPanel
        open={isFindOpen}
        isAboveCanvas={isMobile}
        onOpenChange={onFindOpenChange}
        canvasId={canvasId}
        onGoTo={(noteId) => screenRef.current?.goTo(noteId)}
      />
    </Box>
  );
}

export function OpenView(props: OpenViewProps) {
  return useIsLoaded() ? <OpenCanvas {...props} /> : <OpenFailure />;
}
