import { IconButton } from "@levkobe/c7one-dev";
import { Search } from "lucide-react";
import { useI18n } from "../../i18n/i18n";

interface FindButtonProps {
  isFindOpen: boolean;
  onFindOpenChange: (isOpen: boolean) => void;
}

export function FindButton({ isFindOpen, onFindOpenChange }: FindButtonProps) {
  const { t } = useI18n();
  return <IconButton icon={Search} label={t("find.open")} shortcut="Ctrl+F" onClick={() => onFindOpenChange(!isFindOpen)} />;
}
