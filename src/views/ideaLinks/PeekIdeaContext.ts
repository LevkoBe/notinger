import { createContext } from "react";

export const PeekIdeaContext = createContext<(ideaId: string) => void>(() => undefined);
