import { firstLineOfMarkdown, rememberedPerObject } from "@levkobe/c7one-dev";
import type { Note } from "../data/data";
import { useI18n } from "../i18n/i18n";

const untitledKeyByKind = { note: "note.empty", idea: "idea.untitled", database: "database.untitled" } as const;

const firstLineOf = rememberedPerObject(({ text }: Note) => firstLineOfMarkdown(text));

export function useNoteTitle(): (note: Note) => string {
  const { t } = useI18n();
  return (note) => firstLineOf(note) || t(untitledKeyByKind[note.kind]);
}
