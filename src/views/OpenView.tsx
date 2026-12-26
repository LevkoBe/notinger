import { Box, EmptyMessage, useHashRoute } from "@levkobe/c7one-dev";
import { useDataStatus, useIsLoaded, useRow } from "../data/data";
import { useI18n } from "../i18n/i18n";
import { CanvasScreenView } from "./canvas/canvas";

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

function OpenCanvas() {
  const [id, navigate] = useHashRoute();
  const addressed = useRow("notes", id);
  if (id && !addressed) return <UnknownAddress />;
  const canvasId = addressed?.kind === "note" ? addressed.parentId : addressed?.id;
  return (
    <CanvasScreenView
      key={canvasId}
      canvasId={canvasId}
      addressedNoteId={addressed?.kind === "note" ? addressed.id : undefined}
      onEnter={(enteredId) => navigate(enteredId ?? "")}
    />
  );
}

export function OpenView() {
  return useIsLoaded() ? <OpenCanvas /> : <OpenFailure />;
}
