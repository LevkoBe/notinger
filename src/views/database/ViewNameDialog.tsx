import { Form, Modal } from "@levkobe/c7one-dev";
import { useI18n } from "../../i18n/i18n";

interface ViewNameDialogProps {
  title: string;
  currentName?: string;
  onSave: (name: string) => void;
  onClose: () => void;
}

export function ViewNameDialog({ title, currentName, onSave, onClose }: ViewNameDialogProps) {
  const { t } = useI18n();
  return (
    <Modal open onOpenChange={(isOpen) => !isOpen && onClose()} title={title}>
      <Form
        items={[{ name: "name", label: t("view.name"), validate: true, props: { defaultValue: currentName, autoFocus: true } }]}
        submit={t("dialog.save")}
        onSubmit={({ name }) => {
          onSave(name.trim());
          onClose();
        }}
      />
    </Modal>
  );
}
