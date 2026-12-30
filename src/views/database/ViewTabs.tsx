import { useState } from "react";
import { Box, DropdownMenu, IconButton, Tabs, type Entries } from "@levkobe/c7one-dev";
import { ArrowLeft, ArrowRight, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { useViewCommands } from "../../commands/commands";
import type { View } from "../../data/data";
import { useI18n } from "../../i18n/i18n";
import { ViewNameDialog } from "./ViewNameDialog";

interface ViewTabsProps {
  views: readonly View[];
  openView: View;
  onOpen: (viewId: string) => void;
}

export function ViewTabs({ views, openView, onOpen }: ViewTabsProps) {
  const { t } = useI18n();
  const commands = useViewCommands();
  const [namedView, setNamedView] = useState<"new" | "open">();
  const nameOf = ({ name }: View) => name || t("view.table");
  const index = views.indexOf(openView);
  const swapWith = (neighbour: View | undefined) => ({
    disabled: neighbour === undefined,
    onSelect: () => neighbour && commands.swapViews(openView, neighbour),
  });
  const entries: Entries = [
    { label: t("view.rename"), icon: Pencil, onSelect: () => setNamedView("open") },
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
  const saveName = (name: string) => {
    if (namedView === "new") onOpen(commands.addView(openView.databaseId, name));
    else commands.renameView(openView, name);
  };
  return (
    <Box flow="row" width="fill" className="c7-align gap-1">
      <Tabs
        value={openView.id}
        onValueChange={onOpen}
        items={views.map((view) => ({ value: view.id, label: nameOf(view) }))}
      />
      <IconButton icon={Plus} label={t("view.add")} onClick={() => setNamedView("new")} />
      <DropdownMenu items={entries} trigger={<IconButton icon={MoreHorizontal} label={t("view.actions")} />} />
      {namedView && (
        <ViewNameDialog
          title={t(namedView === "new" ? "view.add" : "view.rename")}
          currentName={namedView === "new" ? undefined : nameOf(openView)}
          onSave={saveName}
          onClose={() => setNamedView(undefined)}
        />
      )}
    </Box>
  );
}
