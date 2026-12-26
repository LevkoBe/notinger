import { useId, useState, type ChangeEvent } from "react";
import { Body, Box, Button, dayKeyOf, downloadJson, FileInput, Icon, Label, Modal, parseJsonOrNull } from "@levkobe/c7one-dev";
import { Download } from "lucide-react";
import { useBackup, useIsLoaded, useRows } from "../data/data";
import { useI18n } from "../i18n/i18n";

type ImportResult = "backup.imported" | "backup.wrongFile";

interface ReplaceNotesDialogProps {
  noteCount: number;
  onReplace: () => void;
  onClose: () => void;
}

function ReplaceNotesDialog({ noteCount, onReplace, onClose }: ReplaceNotesDialogProps) {
  const { t, tn } = useI18n();
  return (
    <Modal
      open
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t("backup.replaceTitle")}
      footer={
        <Button tone="error" onClick={onReplace}>
          {t("backup.replace")}
        </Button>
      }
    >
      <Body>{tn("backup.replaceQuestion", noteCount)}</Body>
    </Modal>
  );
}

function useBackupImport() {
  const { isBackup, restoreBackup } = useBackup();
  const noteCount = useRows("notes").length;
  const [waitingBackup, setWaitingBackup] = useState<unknown>();
  const [result, setResult] = useState<ImportResult>();

  const restore = (backup: unknown) => {
    restoreBackup(backup);
    setWaitingBackup(undefined);
    setResult("backup.imported");
  };
  const readFile = async (file: File) => {
    const content = parseJsonOrNull(await file.text());
    setResult(undefined);
    if (!isBackup(content)) setResult("backup.wrongFile");
    else if (noteCount === 0) restore(content);
    else setWaitingBackup(content);
  };

  return {
    result,
    readFile,
    dialog: waitingBackup !== undefined && (
      <ReplaceNotesDialog
        noteCount={noteCount}
        onReplace={() => restore(waitingBackup)}
        onClose={() => setWaitingBackup(undefined)}
      />
    ),
  };
}

export function BackupSettings() {
  const { t } = useI18n();
  const isLoaded = useIsLoaded();
  const { readBackup } = useBackup();
  const { result, readFile, dialog } = useBackupImport();
  const fileInputId = useId();

  const exportBackup = () => downloadJson(readBackup(), `notinger-${dayKeyOf(new Date())}.json`);
  const importChosenFile = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const file = target.files?.[0];
    if (file) void readFile(file);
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
      <FileInput
        id={fileInputId}
        accept="application/json"
        disabled={!isLoaded}
        error={result === "backup.wrongFile"}
        onChange={importChosenFile}
      />
      {result && <Body role="status">{t(result)}</Body>}
      {dialog}
    </Box>
  );
}
