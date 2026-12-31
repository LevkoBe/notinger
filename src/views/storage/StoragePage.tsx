import { Box, useShortcuts } from "@levkobe/c7one-dev";
import type { DriveBackup } from "@levkobe/c7one-dev/data-drive";
import { useIsLoaded } from "../../data/data";
import { useI18n } from "../../i18n/i18n";
import { DriveBackupOfNotes } from "./DriveBackupOfNotes";
import { FileBackup } from "./FileBackup";
import { NotebookUsage } from "./NotebookUsage";
import type { NotebookExport } from "./useNotebookExport";

export const storageAddress = "storage";

export interface StoragePageProps {
  driveBackup: DriveBackup | undefined;
  notebookExport: NotebookExport;
  onLeave: () => void;
}

export function StoragePage({ driveBackup, notebookExport, onLeave }: StoragePageProps) {
  const { t } = useI18n();
  useShortcuts([{ label: t("storage.leave"), shortcut: "Esc", onSelect: onLeave }]);
  if (!useIsLoaded()) return null;
  return (
    <Box flow="column" width="fill" height="fill" className="c7-align p-4">
      <Box flow="column" width="fill<40rem" className="gap-6 pb-8">
        {driveBackup && <DriveBackupOfNotes driveBackup={driveBackup} />}
        <FileBackup exportNotes={notebookExport.exportNotes} />
        <NotebookUsage driveBackup={driveBackup} />
      </Box>
    </Box>
  );
}
