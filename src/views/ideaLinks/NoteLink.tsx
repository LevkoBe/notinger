import { hashPathOf, Icon, markdownComponents, type MarkdownComponents } from "@levkobe/c7one-dev";
import type { LinkProps } from "@levkobe/c7one-dev/markdown";
import { Lightbulb } from "lucide-react";
import { useRow } from "../../data/data";
import { useI18n } from "../../i18n/i18n";

const OrdinaryLink = markdownComponents.a;

function IdeaLink({ children, ...props }: LinkProps) {
  return (
    <OrdinaryLink {...props}>
      <Icon icon={Lightbulb} className="mr-1 inline size-[1em] align-[-0.125em]" />
      {children}
    </OrdinaryLink>
  );
}

function DeletedLink({ children }: LinkProps) {
  const { t } = useI18n();
  return (
    <span className="text-fg-disabled">
      {children} {t("link.deleted")}
    </span>
  );
}

function NoteLink(props: LinkProps) {
  const noteId = hashPathOf(props.href ?? "");
  const note = useRow("notes", noteId);
  if (!noteId) return <OrdinaryLink {...props} />;
  if (!note) return <DeletedLink {...props} />;
  return note.kind === "idea" ? <IdeaLink {...props} /> : <OrdinaryLink {...props} />;
}

export const linkingComponents: Partial<MarkdownComponents> = { a: NoteLink };
