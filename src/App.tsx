import { AppShell, Breadcrumb } from "@levkobe/c7one-dev";
import { useI18n } from "./i18n/i18n";
import { AppSettings, HistoryButtons, OpenView, SaveFailureToast } from "./views/views";

export function App() {
  const { t } = useI18n();
  return (
    <AppShell
      logo={<Breadcrumb items={[{ value: "first", label: t("canvas.first"), href: "#/" }]} />}
      headerActions={<HistoryButtons />}
      showSettings
      settingsRenderAppSettings={() => <AppSettings />}
    >
      <OpenView />
      <SaveFailureToast />
    </AppShell>
  );
}
