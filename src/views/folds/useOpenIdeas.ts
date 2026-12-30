import { copyWithoutKeys } from "@levkobe/c7one-dev";
import type { Note } from "../../data/data";
import { useSavedValueByNote } from "../useSavedValueByNote";

type PeekWidthByIdea = Readonly<Record<string, number>>;

export interface OpenIdeas {
  peekWidthByIdea: PeekWidthByIdea;
  isOpen: (id: string) => boolean;
  open: (ids: readonly string[]) => void;
  close: (ids: readonly string[]) => void;
  resizePeek: (id: string, width: number) => void;
}

const defaultPeekWidth = 480;

export function useOpenIdeas(notes: readonly Note[]): OpenIdeas {
  const [peekWidthByIdea, setPeekWidthByIdea] = useSavedValueByNote<number>("notinger-open-ideas", notes);
  return {
    peekWidthByIdea,
    isOpen: (id) => id in peekWidthByIdea,
    open: (ids) =>
      setPeekWidthByIdea((current) =>
        ids.every((id) => id in current)
          ? current
          : { ...Object.fromEntries(ids.map((id) => [id, defaultPeekWidth])), ...current },
      ),
    close: (ids) => setPeekWidthByIdea((current) => copyWithoutKeys(current, ids)),
    resizePeek: (id, width) => setPeekWidthByIdea((current) => ({ ...current, [id]: width })),
  };
}
