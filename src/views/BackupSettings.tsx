import { useId, useState, type ChangeEvent } from "react";
import { Body, Box, Button, dayKeyOf, downloadJson, FileInput, hashHrefOf, Icon, Label, ModalClose, parseJsonOrNull, useHashRoute } from "@levkobe/c7one-dev";
import { Download } from "lucide-react";
import { useNotebookCommands } from "../commands/commands";
import { useBackup, useIsLoaded, useRow } from "../data/data";
import { canvasIdShowing } from "../derived/derived";
import { useI18n } from "../i18n/i18n";

interface ImportedIdea {
  id: string;
  summary: string;
}

function nameWithoutExtension(file: File): string {
  return file.name.replace(/\.[^.]+$/, "");
}

function useImportIntoOpenCanvas() {
  const { rowsOfBackup } = useBackup();
  const commands = useNotebookCommands();
  const [openId] = useHashRoute();
  const canvasId = canvasIdShowing(useRow("notes", openId));

  return async (file: File): Promise<ImportedIdea | null> => {
    const clipping = rowsOfBackup(parseJsonOrNull(await file.text()));
    if (!clipping) return null;
    const summary = nameWithoutExtension(file);
    return { id: commands.importInto(canvasId, summary, clipping), summary };
  };
}

function ImportResult({ importedIdea }: { importedIdea: ImportedIdea | null }) {
  const { t } = useI18n();
  if (!importedIdea) return <Body role="status">{t("backup.wrongFile")}</Body>;
  return (
    <Body role="status">
      {t("backup.imported")}{" "}
      <ModalClose>
        <a href={hashHrefOf(importedIdea.id)} className="c7-link">
          {importedIdea.summary}
        </a>
      </ModalClose>
    </Body>
  );
}

export function BackupSettings() {
  const { t } = useI18n();
  const isLoaded = useIsLoaded();
  const { readBackup } = useBackup();
  const importIntoOpenCanvas = useImportIntoOpenCanvas();
  const [importedIdea, setImportedIdea] = useState<ImportedIdea | null>();
  const fileInputId = useId();

  const exportBackup = () => downloadJson(readBackup(), `notinger-${dayKeyOf(new Date())}.json`);
  const importChosenFile = async ({ target }: ChangeEvent<HTMLInputElement>) => {
    const file = target.files?.[0];
    if (!file) return;
    setImportedIdea(await importIntoOpenCanvas(file));
    target.value = "";
  };

  return (
    <Box flow="column" width="fill" className="gap-3">
      <Label>{t("backup.title")}</Label>
      <Body muted>{t("backup.description")}</Body>
      <Button size="sm" variant="secondary" disabled={!isLoaded} onClick={exportBackup}>
        <Icon icon={Download} />
        {t("backup.export")}
      </Button>
      <Label htmlFor={fileInputId}>{t("backup.importLabel")}</Label>
      <Body muted>{t("backup.importDescription")}</Body>
      <FileInput
        id={fileInputId}
        accept="application/json"
        disabled={!isLoaded}
        error={importedIdea === null}
        onChange={(event) => void importChosenFile(event)}
      />
      {importedIdea !== undefined && <ImportResult importedIdea={importedIdea} />}
    </Box>
  );
}
