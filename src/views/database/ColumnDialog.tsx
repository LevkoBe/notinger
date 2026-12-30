import { Form, Modal } from "@levkobe/c7one-dev";
import type { ColumnSettings } from "../../commands/commands";
import { useRows } from "../../data/data";
import { columnKinds, type ColumnKind } from "../../data/schema";
import { useI18n } from "../../i18n/i18n";
import { useNoteTitle } from "../useNoteTitle";

interface ColumnDialogProps {
  databaseId: string;
  column?: ColumnSettings;
  onSave: (settings: ColumnSettings) => void;
  onClose: () => void;
}

function useDatabaseItems() {
  const notes = useRows("notes");
  const noteTitle = useNoteTitle();
  return notes
    .filter(({ kind }) => kind === "database")
    .map((database) => ({ value: database.id, label: noteTitle(database) }));
}

export function ColumnDialog({ databaseId, column, onSave, onClose }: ColumnDialogProps) {
  const { t } = useI18n();
  const isReference = column?.kind === "reference";
  const kindItems = columnKinds
    .filter((kind) => column === undefined || kind !== "reference")
    .map((kind) => ({ value: kind, label: t(`column.kind.${kind}`) }));
  return (
    <Modal open onOpenChange={(isOpen) => !isOpen && onClose()} title={t(column ? "column.edit" : "column.add")}>
      <Form
        items={[
          { name: "name", label: t("column.name"), validate: true, props: { defaultValue: column?.name, autoFocus: true } },
          {
            name: "kind",
            label: t("column.kind"),
            type: "select",
            shownWhen: () => !isReference,
            props: { items: kindItems, defaultValue: column?.kind ?? "text" },
          },
          {
            name: "choices",
            label: t("column.choices"),
            type: "chips",
            shownWhen: ({ kind }) => kind === "choice",
            props: { defaultValues: column?.choices ?? [] },
          },
          {
            name: "referencedDatabaseId",
            label: t("column.referencedDatabase"),
            type: "select",
            shownWhen: ({ kind }) => kind === "reference" && !isReference,
            props: { items: useDatabaseItems(), defaultValue: databaseId },
          },
        ]}
        submit={t("column.save")}
        onSubmit={({ name, kind, choices, referencedDatabaseId }) => {
          onSave({
            name: name.trim(),
            kind: isReference ? "reference" : (kind as ColumnKind),
            choices: kind === "choice" ? choices : column?.choices,
            referencedDatabaseId: kind === "reference" ? referencedDatabaseId : column?.referencedDatabaseId,
          });
          onClose();
        }}
      />
    </Modal>
  );
}
