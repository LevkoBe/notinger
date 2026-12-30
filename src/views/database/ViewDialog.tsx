import { Form, Modal } from "@levkobe/c7one-dev";
import type { ViewSettings } from "../../commands/commands";
import type { Column, View } from "../../data/data";
import { viewKinds, type ViewKind } from "../../data/schema";
import { useI18n } from "../../i18n/i18n";
import { useViewName } from "./useViewName";

interface ViewDialogProps {
  columns: readonly Column[];
  view?: View;
  onSave: (settings: ViewSettings) => void;
  onClose: () => void;
}

const newColumnValue = "new-column";

export function ViewDialog({ columns, view, onSave, onClose }: ViewDialogProps) {
  const { t } = useI18n();
  const viewName = useViewName();
  const choiceColumns = columns.filter(({ kind }) => kind === "choice");
  const newGroupColumn = {
    name: t("view.statusColumn"),
    choices: [t("view.status.toDo"), t("view.status.doing"), t("view.status.done")],
  };
  const groupItems =
    choiceColumns.length > 0
      ? choiceColumns.map(({ id, name }) => ({ value: id, label: name }))
      : [{ value: newColumnValue, label: t("view.newGroupColumn", { name: newGroupColumn.name }) }];
  const currentGroupItem = groupItems.find(({ value }) => value === view?.groupColumnId) ?? groupItems[0];
  const typedNameOf = (name: string) => (view && name === viewName(view) ? view.name : name);
  const groupingOf = (groupedBy: string) => (groupedBy === newColumnValue ? { newGroupColumn } : { groupColumnId: groupedBy });
  return (
    <Modal open onOpenChange={(isOpen) => !isOpen && onClose()} title={t(view ? "view.edit" : "view.add")}>
      <Form
        items={[
          {
            name: "name",
            label: t("view.name"),
            validate: true,
            props: { defaultValue: view && viewName(view), autoFocus: true },
          },
          {
            name: "kind",
            label: t("view.kind"),
            type: "select",
            props: {
              items: viewKinds.map((kind) => ({ value: kind, label: t(`view.${kind}`) })),
              defaultValue: view?.kind ?? "table",
            },
          },
          {
            name: "groupedBy",
            label: t("view.groupedBy"),
            type: "select",
            shownWhen: ({ kind }) => kind === "board",
            props: { items: groupItems, defaultValue: currentGroupItem.value },
          },
        ]}
        submit={t("dialog.save")}
        onSubmit={({ name, kind, groupedBy }) => {
          const grouping = kind === "board" ? groupingOf(groupedBy) : { groupColumnId: view?.groupColumnId };
          onSave({ name: typedNameOf(name.trim()), kind: kind as ViewKind, ...grouping });
          onClose();
        }}
      />
    </Modal>
  );
}
