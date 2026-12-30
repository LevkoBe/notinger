import { Form, Modal } from "@levkobe/c7one-dev";
import type { ColumnSettings } from "../../commands/commands";
import { columnKinds, type ColumnKind } from "../../data/schema";
import { useI18n } from "../../i18n/i18n";

interface ColumnDialogProps {
  column?: ColumnSettings;
  onSave: (settings: ColumnSettings) => void;
  onClose: () => void;
}

export function ColumnDialog({ column, onSave, onClose }: ColumnDialogProps) {
  const { t } = useI18n();
  const kindItems = columnKinds.map((kind) => ({ value: kind, label: t(`column.kind.${kind}`) }));
  return (
    <Modal open onOpenChange={(isOpen) => !isOpen && onClose()} title={t(column ? "column.edit" : "column.add")}>
      <Form
        items={[
          { name: "name", label: t("column.name"), validate: true, props: { defaultValue: column?.name, autoFocus: true } },
          { name: "kind", label: t("column.kind"), type: "select", props: { items: kindItems, defaultValue: column?.kind ?? "text" } },
          {
            name: "choices",
            label: t("column.choices"),
            type: "chips",
            shownWhen: ({ kind }) => kind === "choice",
            props: { defaultValues: column?.choices ?? [] },
          },
        ]}
        submit={t("column.save")}
        onSubmit={({ name, kind, choices }) => {
          onSave({ name: name.trim(), kind: kind as ColumnKind, choices: kind === "choice" ? choices : column?.choices });
          onClose();
        }}
      />
    </Modal>
  );
}
