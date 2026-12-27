import { firstLineOfMarkdown } from "@levkobe/c7one-dev";
import type { Note } from "../data/data";
import { useI18n } from "../i18n/i18n";

const firstLineByNote = new WeakMap<Note, string>();

function firstLineOf(note: Note): string {
  const knownFirstLine = firstLineByNote.get(note);
  if (knownFirstLine !== undefined) return knownFirstLine;
  const firstLine = firstLineOfMarkdown(note.text);
  firstLineByNote.set(note, firstLine);
  return firstLine;
}

export function useNoteTitle(): (note: Note) => string {
  const { t } = useI18n();
  return (note) => firstLineOf(note) || t("idea.untitled");
}
