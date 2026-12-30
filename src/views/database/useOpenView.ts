import { useRows, type View } from "../../data/data";
import { useSavedValueByNote } from "../useSavedValueByNote";

export function useOpenView(databaseId: string, views: readonly View[]) {
  const notes = useRows("notes");
  const [openViewIdByDatabase, setOpenViewIdByDatabase] = useSavedValueByNote<string>("notinger-open-views", notes);
  const openView = views.find(({ id }) => id === openViewIdByDatabase[databaseId]) ?? views[0];
  const open = (viewId: string) => setOpenViewIdByDatabase((current) => ({ ...current, [databaseId]: viewId }));
  return { openView, open };
}
