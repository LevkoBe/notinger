import { Box, EmptyMessage } from "@levkobe/c7one-dev";
import { useDataStatus, useIsLoaded, useRows } from "../data/data";
import { useI18n } from "../i18n/i18n";

function NoteCount() {
  const { tn } = useI18n();
  return <EmptyMessage message={tn("canvas.noteCount", useRows("notes").length)} />;
}

function OpenFailure() {
  const { t } = useI18n();
  return useDataStatus() === "error" && <EmptyMessage message={t("data.openFailed")} />;
}

export function OpenView() {
  return (
    <Box width="fill" height="fill" className="c7-center">
      {useIsLoaded() ? <NoteCount /> : <OpenFailure />}
    </Box>
  );
}
