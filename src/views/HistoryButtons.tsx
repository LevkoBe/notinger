import { IconButton, useShortcuts } from "@levkobe/c7one-dev";
import { Redo2, Undo2 } from "lucide-react";
import { useHistory } from "../data/data";
import { useI18n } from "../i18n/i18n";

export function HistoryButtons() {
  const { t } = useI18n();
  const { undo, redo, canUndo, canRedo } = useHistory();
  const actions = [
    { label: t("history.undo"), icon: Undo2, shortcut: "Ctrl+Z", repeatable: true, disabled: !canUndo, onSelect: undo },
    { label: t("history.redo"), icon: Redo2, shortcut: "Ctrl+Shift+Z", repeatable: true, disabled: !canRedo, onSelect: redo },
  ] as const;
  useShortcuts(actions);
  return actions.map(({ label, icon, shortcut, disabled, onSelect }) => (
    <IconButton
      key={label}
      icon={icon}
      label={label}
      title={`${label} (${shortcut})`}
      disabled={disabled}
      onClick={onSelect}
    />
  ));
}
