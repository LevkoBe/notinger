import { Button, Icon, IconButton, useIsMobile } from "@levkobe/c7one-dev";
import { useDriveBackup, type DriveBackup } from "@levkobe/c7one-dev/data-drive";
import { CloudOff, Download, type LucideIcon } from "lucide-react";
import { useI18n } from "../../i18n/i18n";
import type { NotebookExport } from "./useNotebookExport";

interface ReminderButtonProps {
  icon: LucideIcon;
  text: string;
  label: string;
  onClick: () => void;
}

function ReminderButton({ icon, text, label, onClick }: ReminderButtonProps) {
  if (useIsMobile()) return <IconButton icon={icon} label={label} onClick={onClick} />;
  return (
    <Button size="sm" variant="secondary" title={label} aria-label={label} onClick={onClick}>
      <Icon icon={icon} />
      {text}
    </Button>
  );
}

function ExportReminder({ isOverdue, daysSinceExport, exportNotes }: NotebookExport) {
  const { t, tn } = useI18n();
  if (!isOverdue) return null;
  const exportLabel = t("backup.export");
  const reminder = daysSinceExport === null ? exportLabel : tn("backup.lastExport", daysSinceExport);
  const label = daysSinceExport === null ? exportLabel : `${exportLabel}. ${reminder}`;
  return <ReminderButton icon={Download} text={reminder} label={label} onClick={exportNotes} />;
}

interface BackupReminderProps {
  driveBackup: DriveBackup | undefined;
  notebookExport: NotebookExport;
}

export function BackupReminder({ driveBackup, notebookExport }: BackupReminderProps) {
  const { t } = useI18n();
  const { status } = useDriveBackup(driveBackup);
  if (status === "off") return <ExportReminder {...notebookExport} />;
  if (status !== "paused") return null;
  return (
    <ReminderButton
      icon={CloudOff}
      text={t("backup.driveContinue")}
      label={t("backup.driveContinueLabel")}
      onClick={() => void driveBackup?.turnOn()}
    />
  );
}
