import { Box, Label, LocaleSelect } from "@levkobe/c7one-dev";
import { appLocales, useI18n } from "../i18n/i18n";

export function AppSettings() {
  const { t } = useI18n();
  return (
    <Box flow="row" width="fill" className="c7-align gap-3">
      <Label>{t("locale.label")}</Label>
      <LocaleSelect locales={appLocales} />
    </Box>
  );
}
