import { createContext, useContext, type ReactNode } from "react";
import { useRows } from "../../data/data";
import { useOpenIdeas, type OpenIdeas } from "./useOpenIdeas";
import { useOpenWraps, type OpenWraps } from "./useOpenWraps";

export type { OpenIdeas, OpenWraps };

export interface Folds {
  openIdeas: OpenIdeas;
  openWraps: OpenWraps;
}

const FoldsContext = createContext<Folds | null>(null);

export function FoldsProvider({ children }: { children: ReactNode }) {
  const notes = useRows("notes");
  const openIdeas = useOpenIdeas(notes);
  const openWraps = useOpenWraps(notes);
  return <FoldsContext value={{ openIdeas, openWraps }}>{children}</FoldsContext>;
}

export function useFolds(): Folds {
  const folds = useContext(FoldsContext);
  if (!folds) throw new Error("Notes must be rendered inside a FoldsProvider.");
  return folds;
}
