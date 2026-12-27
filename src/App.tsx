import { AppShell } from "@levkobe/c7one-dev";
import { AppSettings, FindButton, HistoryButtons, OpenView, PlaceBreadcrumb, SaveFailureToast, useFindOpening } from "./views/views";

export function App() {
  const findOpening = useFindOpening();
  return (
    <AppShell
      logo={<PlaceBreadcrumb />}
      headerActions={
        <>
          <FindButton {...findOpening} />
          <HistoryButtons />
        </>
      }
      showSettings
      settingsRenderAppSettings={() => <AppSettings />}
    >
      <OpenView {...findOpening} />
      <SaveFailureToast />
    </AppShell>
  );
}
