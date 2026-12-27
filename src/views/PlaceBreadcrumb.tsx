import { Breadcrumb, hashHrefOf, useHashRoute } from "@levkobe/c7one-dev";
import { useRows } from "../data/data";
import { breadcrumbOf } from "../derived/derived";
import { useI18n } from "../i18n/i18n";
import { useNoteTitle } from "./useNoteTitle";

export function PlaceBreadcrumb() {
  const { t } = useI18n();
  const noteTitle = useNoteTitle();
  const [openId] = useHashRoute();
  const path = breadcrumbOf(useRows("notes"), openId);
  return (
    <Breadcrumb
      items={[
        { value: "first", label: t("canvas.first"), href: hashHrefOf("") },
        ...path.map((note) => ({ value: note.id, label: noteTitle(note), href: hashHrefOf(note.id) })),
      ]}
    />
  );
}
