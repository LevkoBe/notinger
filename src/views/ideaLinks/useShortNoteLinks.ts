import { useRows } from "../../data/data";
import { noteByIdOf, withShortNoteLinks } from "../../derived/derived";
import { useNoteTitle } from "../useNoteTitle";

export function useShortNoteLinks() {
  const notes = useRows("notes");
  const noteTitle = useNoteTitle();
  return (pastedText: string, textBefore: string) => {
    const noteById = noteByIdOf(notes);
    const titleOf = (id: string) => {
      const note = noteById.get(id);
      return note && noteTitle(note);
    };
    return withShortNoteLinks(pastedText, textBefore, titleOf);
  };
}
