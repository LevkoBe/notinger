import { dayKeyOf, daysBetween, downloadJson, useLocalStorageState, useNow } from "@levkobe/c7one-dev";
import { useBackup, useRows } from "../../data/data";

const storageKey = "notinger-last-export";
const hourInMs = 3_600_000;
const daysUntilOverdue = 7;

export interface NotebookExport {
  exportNotes: () => void;
  daysSinceExport: number | null;
  isOverdue: boolean;
}

export function useNotebookExport(): NotebookExport {
  const { readBackup } = useBackup();
  const hasNotes = useRows("notes").length > 0;
  const now = useNow(hourInMs);
  const [lastExportTime, setLastExportTime] = useLocalStorageState<number | null>(storageKey, (saved) => saved);
  const daysSinceExport = lastExportTime === null ? null : daysBetween(new Date(lastExportTime), now);

  const exportNotes = () => {
    const exportedAt = new Date();
    downloadJson(readBackup(), `notinger-${dayKeyOf(exportedAt)}.json`);
    setLastExportTime(exportedAt.getTime());
  };

  return {
    exportNotes,
    daysSinceExport,
    isOverdue: hasNotes && (daysSinceExport === null || daysSinceExport >= daysUntilOverdue),
  };
}
