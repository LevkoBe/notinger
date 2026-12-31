import { useState } from "react";
import { AppShell, useHashRoute } from "@levkobe/c7one-dev";
import { useDriveProtection, type DriveBackup } from "@levkobe/c7one-dev/data-drive";
import { useBackup } from "./data/data";
import {
  AppSettings,
  BackupReminder,
  FindButton,
  HistoryButtons,
  OpenView,
  PlaceBreadcrumb,
  SaveFailureToast,
  storageAddress,
  StorageButton,
  StoragePage,
  useFindOpening,
  useNotebookExport,
} from "./views/views";

function useStorageOpening() {
  const [address, navigate] = useHashRoute();
  const isStorageOpen = address === storageAddress;
  const [addressToReturnTo, setAddressToReturnTo] = useState("");
  const leaveStorage = () => navigate(addressToReturnTo);
  const openStorage = () => {
    setAddressToReturnTo(address);
    navigate(storageAddress);
  };
  const toggleStorage = isStorageOpen ? leaveStorage : openStorage;
  return { isStorageOpen, leaveStorage, toggleStorage };
}

export function App({ driveBackup }: { driveBackup?: DriveBackup }) {
  const findOpening = useFindOpening();
  const notebookExport = useNotebookExport();
  const { isStorageOpen, leaveStorage, toggleStorage } = useStorageOpening();
  useDriveProtection(driveBackup, useBackup());
  return (
    <AppShell
      logo={<PlaceBreadcrumb />}
      headerActions={
        <>
          {!isStorageOpen && <FindButton {...findOpening} />}
          <HistoryButtons />
          <BackupReminder driveBackup={driveBackup} notebookExport={notebookExport} />
          <StorageButton isOpen={isStorageOpen} onToggle={toggleStorage} />
        </>
      }
      showSettings
      settingsRenderAppSettings={() => <AppSettings />}
    >
      {isStorageOpen ? (
        <StoragePage driveBackup={driveBackup} notebookExport={notebookExport} onLeave={leaveStorage} />
      ) : (
        <OpenView {...findOpening} />
      )}
      <SaveFailureToast />
    </AppShell>
  );
}
