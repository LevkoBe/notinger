import { useRef, useState } from "react";
import { Box, EmptyMessage, useHashRoute, useIsMobile } from "@levkobe/c7one-dev";
import { useDataStatus, useIsLoaded, useRow } from "../data/data";
import { useI18n } from "../i18n/i18n";
import { CanvasScreenView, type CanvasScreenHandle } from "./canvas/canvas";
import { DatabaseView } from "./database/database";
import { DocumentView } from "./document/document";
import { FindPanel, type FindOpening } from "./find/find";
import { FoldsProvider } from "./folds/folds";
import { NotebookNamesProvider } from "./formulas/formulas";
import { PeekIdeaContext } from "./ideaLinks/ideaLinks";
import { IdeaPeekModal } from "./IdeaPeekModal";
import { usePreviousValue } from "./usePreviousValue";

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

type Enter = (id: string | undefined) => void;

interface OpenCanvasProps extends FindOpening {
  canvasId: string | undefined;
  noteToShowId: string | undefined;
  onEnter: Enter;
}

function OpenCanvas({ canvasId, noteToShowId, onEnter, isFindOpen, onFindOpenChange }: OpenCanvasProps) {
  const screenRef = useRef<CanvasScreenHandle>(null);
  const isMobile = useIsMobile();
  return (
    <Box flow={isMobile ? "column" : "row"} width="fill" height="fill">
      <CanvasScreenView key={canvasId} screenRef={screenRef} canvasId={canvasId} noteToShowId={noteToShowId} onEnter={onEnter} />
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

function OpenPlace({ id, onEnter, ...findOpening }: FindOpening & { id: string; onEnter: Enter }) {
  const place = useRow("notes", id);
  const previousPlace = useRow("notes", usePreviousValue(id));
  if (id && !place) return <UnknownAddress />;
  if (place?.kind === "note") {
    return <DocumentView key={id} {...findOpening} note={place} onLeave={() => onEnter(place.parentId)} />;
  }
  if (place?.kind === "database") {
    return <DatabaseView key={id} {...findOpening} databaseId={id} onLeave={() => onEnter(place.parentId)} onEnter={onEnter} />;
  }
  const isBackFromFullScreen = previousPlace !== undefined && previousPlace.kind !== "idea" && previousPlace.parentId === place?.id;
  return (
    <OpenCanvas
      {...findOpening}
      canvasId={place?.id}
      noteToShowId={isBackFromFullScreen ? previousPlace.id : undefined}
      onEnter={onEnter}
    />
  );
}

function OpenNotebook(findOpening: FindOpening) {
  const [id, navigate] = useHashRoute();
  const enter: Enter = (enteredId) => navigate(enteredId ?? "");
  const [peekedIdeaId, setPeekedIdeaId] = useState<string>();
  const stopPeeking = () => setPeekedIdeaId(undefined);
  const enterFromPeek: Enter = (enteredId) => {
    stopPeeking();
    enter(enteredId);
  };
  return (
    <NotebookNamesProvider>
      <FoldsProvider>
        <PeekIdeaContext value={setPeekedIdeaId}>
          <OpenPlace {...findOpening} id={id} onEnter={enter} />
          <IdeaPeekModal ideaId={peekedIdeaId} onClose={stopPeeking} onEnter={enterFromPeek} />
        </PeekIdeaContext>
      </FoldsProvider>
    </NotebookNamesProvider>
  );
}

export function OpenView(findOpening: FindOpening) {
  return useIsLoaded() ? <OpenNotebook {...findOpening} /> : <OpenFailure />;
}
