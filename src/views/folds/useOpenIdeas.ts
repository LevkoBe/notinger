import { copyWithoutKeys } from "@levkobe/c7one-dev";
import type { WhiteboardItemSize } from "@levkobe/c7one-dev/whiteboard";
import type { Note } from "../../data/data";
import { useSavedValueByNote } from "../useSavedValueByNote";

type PeekSizeByIdea = Readonly<Record<string, WhiteboardItemSize>>;

export interface OpenIdeas {
  peekSizeByIdea: PeekSizeByIdea;
  isOpen: (id: string) => boolean;
  open: (ids: readonly string[]) => void;
  close: (ids: readonly string[]) => void;
  resizePeek: (id: string, size: WhiteboardItemSize) => void;
}

const defaultPeekSize: WhiteboardItemSize = { width: 480, height: 380 };

export function useOpenIdeas(notes: readonly Note[]): OpenIdeas {
  const [peekSizeByIdea, setPeekSizeByIdea] = useSavedValueByNote<WhiteboardItemSize>("notinger-open-idea-sizes", notes);
  return {
    peekSizeByIdea,
    isOpen: (id) => id in peekSizeByIdea,
    open: (ids) =>
      setPeekSizeByIdea((current) =>
        ids.every((id) => id in current)
          ? current
          : { ...Object.fromEntries(ids.map((id) => [id, defaultPeekSize])), ...current },
      ),
    close: (ids) => setPeekSizeByIdea((current) => copyWithoutKeys(current, ids)),
    resizePeek: (id, size) => setPeekSizeByIdea((current) => ({ ...current, [id]: size })),
  };
}
