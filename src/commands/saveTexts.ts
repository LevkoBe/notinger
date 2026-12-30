import type { TableWriter } from "@levkobe/c7one-dev/data";
import type { NewNote, Note } from "../data/data";
import type { ChangedText } from "../derived/derived";

export function saveTexts(noteTable: TableWriter<Note, NewNote>, changedTexts: readonly ChangedText[]): void {
  for (const { id, text } of changedTexts) noteTable.update(id, { text });
}
