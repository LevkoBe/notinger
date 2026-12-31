import { Breadcrumb, hashHrefOf, useHashRoute } from "@levkobe/c7one-dev";
import { useNotebookCommands } from "../commands/commands";
import { useRows } from "../data/data";
import { breadcrumbOf } from "../derived/derived";
import { useI18n } from "../i18n/i18n";
import { storageAddress } from "./storage/storage";
import { useNoteTitle } from "./useNoteTitle";

export function PlaceBreadcrumb() {
  const { t } = useI18n();
  const noteTitle = useNoteTitle();
  const [openId] = useHashRoute();
  const commands = useNotebookCommands();
  const path = breadcrumbOf(useRows("notes"), openId);
  const openNote = path[path.length - 1];
  const isNamed = openNote !== undefined && openNote.kind !== "note";
  return (
    <Breadcrumb
      currentName={openNote?.text}
      onRename={isNamed ? (name) => commands.edit(openNote.id, name) : undefined}
      items={[
        { value: "first", label: t("canvas.first"), href: hashHrefOf("") },
        ...(openId === storageAddress ? [{ value: openId, label: t("storage.title"), href: hashHrefOf(openId) }] : []),
        ...path.map((note) => ({ value: note.id, label: noteTitle(note), href: hashHrefOf(note.id) })),
      ]}
    />
  );
}
