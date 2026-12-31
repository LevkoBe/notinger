import { Body, hashHrefOf } from "@levkobe/c7one-dev";
import { useI18n } from "../../i18n/i18n";
import type { ImportedIdea } from "./useImportAsIdea";

export function ImportedIdeaLink({ id, summary }: ImportedIdea) {
  const { t } = useI18n();
  return (
    <Body role="status">
      {t("backup.imported")}{" "}
      <a href={hashHrefOf(id)} className="c7-link">
        {summary}
      </a>
    </Body>
  );
}
