import { useEffect, useState } from "react";
import { Toast } from "@levkobe/c7one-dev";
import { useDataStatus, useIsLoaded } from "../data/data";
import { useI18n } from "../i18n/i18n";

const shownForMs = 15_000;

export function SaveFailureToast() {
  const { t } = useI18n();
  const isLoaded = useIsLoaded();
  const hasSaveFailed = useDataStatus() === "error" && isLoaded;
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    if (hasSaveFailed) setIsOpen(true);
  }, [hasSaveFailed]);
  return (
    <Toast
      variant="error"
      duration={shownForMs}
      open={isOpen}
      onOpenChange={setIsOpen}
      title={t("data.saveFailed")}
      description={t("data.saveFailedAdvice")}
    />
  );
}
