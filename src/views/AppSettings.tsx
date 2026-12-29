import { Box, Label, LocaleSelect } from "@levkobe/c7one-dev";
import { appLocales, useI18n } from "../i18n/i18n";
import { BackupSettings } from "./BackupSettings";
import type { NotebookExport } from "./useNotebookExport";

export function AppSettings({ notebookExport }: { notebookExport: NotebookExport }) {
  const { t } = useI18n();
  return (
    <Box flow="column" width="fill" className="gap-6">
      <Box flow="row" width="fill" className="c7-align gap-3">
        <Label>{t("locale.label")}</Label>
        <LocaleSelect locales={appLocales} />
      </Box>
      <BackupSettings {...notebookExport} />
    </Box>
  );
}
