import { AppShell } from "@levkobe/c7one-dev";
import {
  AppSettings,
  ExportReminder,
  FindButton,
  HistoryButtons,
  OpenView,
  PlaceBreadcrumb,
  SaveFailureToast,
  useFindOpening,
  useNotebookExport,
} from "./views/views";

export function App() {
  const findOpening = useFindOpening();
  const notebookExport = useNotebookExport();
  return (
    <AppShell
      logo={<PlaceBreadcrumb />}
      headerActions={
        <>
          <FindButton {...findOpening} />
          <HistoryButtons />
          <ExportReminder {...notebookExport} />
        </>
      }
      showSettings
      settingsRenderAppSettings={() => <AppSettings notebookExport={notebookExport} />}
    >
      <OpenView {...findOpening} />
      <SaveFailureToast />
    </AppShell>
  );
}
