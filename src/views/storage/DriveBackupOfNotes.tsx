import { useState } from "react";
import { Box, Surface } from "@levkobe/c7one-dev";
import { DriveBackupPanel, type DriveBackup, type DriveFile } from "@levkobe/c7one-dev/data-drive";
import { useI18n } from "../../i18n/i18n";
import { ImportedIdeaLink } from "./ImportedIdeaLink";
import { useImportAsIdea, type ImportedIdea } from "./useImportAsIdea";

export function DriveBackupOfNotes({ driveBackup }: { driveBackup: DriveBackup }) {
  const { t } = useI18n();
  const importAsIdea = useImportAsIdea();
  const [importedIdea, setImportedIdea] = useState<ImportedIdea>();

  const addAsIdea = (content: unknown, { name }: DriveFile) => {
    const idea = importAsIdea(name, content);
    if (!idea) throw new Error("The file isn't a Notinger backup.");
    setImportedIdea(idea);
  };

  return (
    <Surface elevated width="fill" title={t("backup.driveTitle")}>
      <Box flow="column" width="fill" className="gap-3">
        <DriveBackupPanel driveBackup={driveBackup} fileActions={[{ label: t("backup.addAsIdea"), run: addAsIdea }]} />
        {importedIdea && <ImportedIdeaLink {...importedIdea} />}
      </Box>
    </Surface>
  );
}
