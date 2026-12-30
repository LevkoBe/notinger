import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useLibI18n } from "@levkobe/c7one-dev";
import { useRows } from "../../data/data";
import { NotebookNames } from "../../derived/derived";

const NotebookNamesContext = createContext<NotebookNames | null>(null);

export function NotebookNamesProvider({ children }: { children: ReactNode }) {
  const { locale, t } = useLibI18n();
  const notebook = useRows("notebook");
  const notes = useRows("notes");
  const columns = useRows("columns");
  const records = useRows("records");
  const views = useRows("views");
  const names = useMemo(
    () => new NotebookNames({ notebook, notes, columns, records, views }, { locale, t }),
    [notebook, notes, columns, records, views, locale, t],
  );
  return <NotebookNamesContext value={names}>{children}</NotebookNamesContext>;
}

export function useNotebookNames(): NotebookNames {
  const names = useContext(NotebookNamesContext);
  if (!names) throw new Error("Formulas must be rendered inside a NotebookNamesProvider.");
  return names;
}
