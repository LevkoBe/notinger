import { useState } from "react";
import { AppShell } from "@levkobe/c7one-dev";
import { AppSettings, CanvasBreadcrumb, FindButton, HistoryButtons, OpenView, SaveFailureToast } from "./views/views";

export function App() {
  const [isFindOpen, setIsFindOpen] = useState(false);
  return (
    <AppShell
      logo={<CanvasBreadcrumb />}
      headerActions={
        <>
          <FindButton isFindOpen={isFindOpen} onFindOpenChange={setIsFindOpen} />
          <HistoryButtons />
        </>
      }
      showSettings
      settingsRenderAppSettings={() => <AppSettings />}
    >
      <OpenView isFindOpen={isFindOpen} onFindOpenChange={setIsFindOpen} />
      <SaveFailureToast />
    </AppShell>
  );
}
