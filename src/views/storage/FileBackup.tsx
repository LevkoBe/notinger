import { useId, useState, type ChangeEvent } from "react";
import { Body, Box, Button, FileInput, Icon, Label, parseJsonOrNull, Surface } from "@levkobe/c7one-dev";
import { Download } from "lucide-react";
import { useI18n } from "../../i18n/i18n";
import { ImportedIdeaLink } from "./ImportedIdeaLink";
import { useImportAsIdea, type ImportedIdea } from "./useImportAsIdea";
import type { NotebookExport } from "./useNotebookExport";

export function FileBackup({ exportNotes }: Pick<NotebookExport, "exportNotes">) {
  const { t } = useI18n();
  const importAsIdea = useImportAsIdea();
  const [importedIdea, setImportedIdea] = useState<ImportedIdea | null>();
  const fileInputId = useId();

  const importChosenFile = async ({ target }: ChangeEvent<HTMLInputElement>) => {
    const file = target.files?.[0];
    if (!file) return;
    setImportedIdea(importAsIdea(file.name, parseJsonOrNull(await file.text())));
    target.value = "";
  };

  return (
    <Surface elevated width="fill" title={t("backup.title")} description={t("backup.description")}>
      <Box flow="column" width="fill" className="gap-3">
        <Button variant="secondary" onClick={exportNotes}>
          <Icon icon={Download} />
          {t("backup.export")}
        </Button>
        <Label htmlFor={fileInputId}>{t("backup.importLabel")}</Label>
        <Body muted>{t("backup.importDescription")}</Body>
        <FileInput
          id={fileInputId}
          accept="application/json"
          error={importedIdea === null}
          onChange={(event) => void importChosenFile(event)}
        />
        {importedIdea === null && <Body role="status">{t("backup.wrongFile")}</Body>}
        {importedIdea && <ImportedIdeaLink {...importedIdea} />}
      </Box>
    </Surface>
  );
}
