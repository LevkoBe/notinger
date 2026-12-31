import { IconButton } from "@levkobe/c7one-dev";
import { HardDrive } from "lucide-react";
import { useI18n } from "../../i18n/i18n";

interface StorageButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function StorageButton({ isOpen, onToggle }: StorageButtonProps) {
  const { t } = useI18n();
  return <IconButton icon={HardDrive} label={t("storage.title")} aria-pressed={isOpen} onClick={onToggle} />;
}
