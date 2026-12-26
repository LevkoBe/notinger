import { Breadcrumb, firstLineOfMarkdown, useHashRoute } from "@levkobe/c7one-dev";
import { useRows } from "../data/data";
import { breadcrumbOf } from "../derived/derived";
import { useI18n } from "../i18n/i18n";

export function CanvasBreadcrumb() {
  const { t } = useI18n();
  const [openId] = useHashRoute();
  const ideas = breadcrumbOf(useRows("notes"), openId).filter(({ kind }) => kind === "idea");
  return (
    <Breadcrumb
      items={[
        { value: "first", label: t("canvas.first"), href: "#/" },
        ...ideas.map(({ id, text }) => ({
          value: id,
          label: firstLineOfMarkdown(text) || t("idea.untitled"),
          href: `#/${id}`,
        })),
      ]}
    />
  );
}
