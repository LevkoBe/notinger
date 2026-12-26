import { Form, Modal } from "@levkobe/c7one-dev";
import type { Link } from "../../data/data";
import { useI18n } from "../../i18n/i18n";

interface LinkLabelDialogProps {
  link: Link;
  onSave: (label: string) => void;
  onClose: () => void;
}

export function LinkLabelDialog({ link, onSave, onClose }: LinkLabelDialogProps) {
  const { t } = useI18n();
  return (
    <Modal open onOpenChange={(isOpen) => !isOpen && onClose()} title={t("link.label")}>
      <Form
        items={[{ name: "label", label: t("link.labelField"), props: { defaultValue: link.label, autoFocus: true } }]}
        submit={t("link.saveLabel")}
        onSubmit={({ label }) => {
          onSave(label.trim());
          onClose();
        }}
      />
    </Modal>
  );
}
