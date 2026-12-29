import { Button, Icon, IconButton, useIsMobile } from "@levkobe/c7one-dev";
import { Download } from "lucide-react";
import { useI18n } from "../i18n/i18n";
import type { NotebookExport } from "./useNotebookExport";

export function ExportReminder({ isOverdue, daysSinceExport, exportNotes }: NotebookExport) {
  const { t, tn } = useI18n();
  const isMobile = useIsMobile();
  if (!isOverdue) return null;

  const exportLabel = t("backup.export");
  const reminder = daysSinceExport === null ? exportLabel : tn("backup.lastExport", daysSinceExport);
  const fullLabel = daysSinceExport === null ? exportLabel : `${exportLabel}. ${reminder}`;
  if (isMobile) return <IconButton icon={Download} label={fullLabel} onClick={exportNotes} />;
  return (
    <Button size="sm" variant="secondary" title={exportLabel} aria-label={fullLabel} onClick={exportNotes}>
      <Icon icon={Download} />
      {reminder}
    </Button>
  );
}
