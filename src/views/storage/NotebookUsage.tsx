import { Surface, UsageMeters, useDeviceUsage, type UsageItem } from "@levkobe/c7one-dev";
import { useDriveUsage, type DriveBackup } from "@levkobe/c7one-dev/data-drive";
import { useRows } from "../../data/data";
import { notebookSizeOf } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";

const smoothNoteCount = 2000;
const smoothCanvasCount = 1000;
const smoothTextLength = 1_000_000;
const smoothDatabaseCount = 1000;

function useNotebookItems(): UsageItem[] {
  const { t } = useI18n();
  const size = notebookSizeOf(useRows("notes"), useRows("records"));
  return [
    { id: "notes", label: t("usage.notes"), used: size.noteCount, limit: smoothNoteCount, description: t("usage.notes.description") },
    { id: "canvas", label: t("usage.canvas"), used: size.fullestCanvasCount, limit: smoothCanvasCount, description: t("usage.canvas.description") },
    { id: "text", label: t("usage.text"), used: size.longestTextLength, limit: smoothTextLength, description: t("usage.text.description") },
    { id: "database", label: t("usage.database"), used: size.largestDatabaseCount, limit: smoothDatabaseCount, description: t("usage.database.description") },
  ];
}

export function NotebookUsage({ driveBackup }: { driveBackup: DriveBackup | undefined }) {
  const { t } = useI18n();
  const items = [...useNotebookItems(), ...useDeviceUsage(["browserStorage", "memory"]), ...useDriveUsage(driveBackup)];
  return (
    <Surface elevated width="fill" title={t("usage.title")} description={t("usage.description")}>
      <UsageMeters items={items} />
    </Surface>
  );
}
