import { useContext, type MouseEvent } from "react";
import { hashPathOf, Icon, markdownComponents, type MarkdownComponents } from "@levkobe/c7one-dev";
import type { LinkProps } from "@levkobe/c7one-dev/markdown";
import { Lightbulb } from "lucide-react";
import { useRow } from "../../data/data";
import { useI18n } from "../../i18n/i18n";
import { isPlainClick } from "../isPlainClick";
import { PeekIdeaContext } from "./PeekIdeaContext";

const OrdinaryLink = markdownComponents.a;

function IdeaLink({ ideaId, href, title, children }: LinkProps & { ideaId: string }) {
  const { t } = useI18n();
  const peekIdea = useContext(PeekIdeaContext);
  const peekOnPlainClick = (event: MouseEvent) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    peekIdea(ideaId);
  };
  return (
    <a href={href} title={title ?? t("idea.open")} onClick={peekOnPlainClick} className="c7-link">
      <Icon icon={Lightbulb} className="mr-1 inline size-[1em] align-[-0.125em]" />
      {children}
    </a>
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
  return note.kind === "idea" ? <IdeaLink {...props} ideaId={noteId} /> : <OrdinaryLink {...props} />;
}

export const linkingComponents: Partial<MarkdownComponents> = { a: NoteLink };
