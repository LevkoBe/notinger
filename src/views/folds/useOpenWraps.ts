import { useCallback } from "react";
import type { Note } from "../../data/data";
import { useSavedValueByNote } from "../useSavedValueByNote";

type OpenWrapIdsByNote = Readonly<Record<string, readonly string[]>>;

export interface OpenWraps {
  openIdsIn: (noteId: string) => readonly string[];
  setOpenIds: (openIdsByNote: OpenWrapIdsByNote) => void;
}

const noneOpen: readonly string[] = [];

export function useOpenWraps(notes: readonly Note[]): OpenWraps {
  const [openIdsByNote, setOpenIdsByNote] = useSavedValueByNote<readonly string[]>("notinger-open-wraps", notes);
  const setOpenIds = useCallback(
    (changedIdsByNote: OpenWrapIdsByNote) => setOpenIdsByNote((current) => ({ ...current, ...changedIdsByNote })),
    [setOpenIdsByNote],
  );
  return { openIdsIn: (noteId) => openIdsByNote[noteId] ?? noneOpen, setOpenIds };
}
