import { AppShell } from "@levkobe/c7one-dev";
import { AppSettings, CanvasBreadcrumb, HistoryButtons, OpenView, SaveFailureToast } from "./views/views";

export function App() {
  return (
    <AppShell
      logo={<CanvasBreadcrumb />}
      headerActions={<HistoryButtons />}
      showSettings
      settingsRenderAppSettings={() => <AppSettings />}
    >
      <OpenView />
      <SaveFailureToast />
    </AppShell>
  );
}
