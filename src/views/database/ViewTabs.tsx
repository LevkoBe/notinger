import { Box, DropdownMenu, IconButton, Tabs, type Entries } from "@levkobe/c7one-dev";
import { ArrowLeft, ArrowRight, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { useViewCommands } from "../../commands/commands";
import type { View } from "../../data/data";
import { useI18n } from "../../i18n/i18n";
import { useViewName } from "./useViewName";

interface ViewTabsProps {
  views: readonly View[];
  openView: View;
  onOpen: (viewId: string) => void;
  onAdd: () => void;
  onEdit: () => void;
}

export function ViewTabs({ views, openView, onOpen, onAdd, onEdit }: ViewTabsProps) {
  const { t } = useI18n();
  const commands = useViewCommands();
  const viewName = useViewName();
  const index = views.indexOf(openView);
  const swapWith = (neighbour: View | undefined) => ({
    disabled: neighbour === undefined,
    onSelect: () => neighbour && commands.swapViews(openView, neighbour),
  });
  const entries: Entries = [
    { label: t("view.edit"), icon: Pencil, onSelect: onEdit },
    { label: t("order.moveLeft"), icon: ArrowLeft, ...swapWith(views[index - 1]) },
    { label: t("order.moveRight"), icon: ArrowRight, ...swapWith(views[index + 1]) },
    "-",
    {
      label: t("view.delete"),
      icon: Trash2,
      tone: "error",
      disabled: views.length === 1,
      onSelect: () => commands.deleteView(openView.id),
    },
  ];
  return (
    <Box flow="row" width="fill" className="c7-align gap-1">
      <Tabs
        value={openView.id}
        onValueChange={onOpen}
        items={views.map((view) => ({ value: view.id, label: viewName(view) }))}
      />
      <IconButton icon={Plus} label={t("view.add")} onClick={onAdd} />
      <DropdownMenu items={entries} trigger={<IconButton icon={MoreHorizontal} label={t("view.actions")} />} />
    </Box>
  );
}
