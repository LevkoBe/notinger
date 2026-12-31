import { useNotebookCommands } from "../../commands/commands";
import { useBackup } from "../../data/data";

export interface ImportedIdea {
  id: string;
  summary: string;
}

const firstCanvasId = undefined;

function nameWithoutExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "");
}

export function useImportAsIdea(): (fileName: string, content: unknown) => ImportedIdea | null {
  const { rowsOfBackup } = useBackup();
  const commands = useNotebookCommands();
  return (fileName, content) => {
    const clipping = rowsOfBackup(content);
    if (!clipping) return null;
    const summary = nameWithoutExtension(fileName);
    return { id: commands.importInto(firstCanvasId, summary, clipping), summary };
  };
}
