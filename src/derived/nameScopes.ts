import type { NotebookTables } from "../data/data";
import type { NameSharing } from "../data/schema";
import { noteByIdOf } from "./canvases";

const defaultSharingOfFirstCanvas: NameSharing = "separate";

export function sharingOfFirstCanvas({ notebook }: Pick<NotebookTables, "notebook">): NameSharing {
  return notebook[0]?.names ?? defaultSharingOfFirstCanvas;
}

export class NameScopes {
  private readonly noteById;
  private readonly sharingOfFirstCanvas;
  private readonly scopeIdByCanvasId = new Map<string | undefined, string | undefined>();

  constructor(tables: Pick<NotebookTables, "notes" | "notebook">) {
    this.noteById = noteByIdOf(tables.notes);
    this.sharingOfFirstCanvas = sharingOfFirstCanvas(tables);
  }

  scopeIdOf(canvasId: string | undefined): string | undefined {
    if (canvasId === undefined || this.sharingOf(canvasId)) return canvasId;
    if (this.scopeIdByCanvasId.has(canvasId)) return this.scopeIdByCanvasId.get(canvasId);
    this.scopeIdByCanvasId.set(canvasId, canvasId);
    const outerScopeId = this.scopeIdOf(this.noteById.get(canvasId)?.parentId);
    const scopeId = this.sharingOf(outerScopeId) === "shared" ? outerScopeId : canvasId;
    this.scopeIdByCanvasId.set(canvasId, scopeId);
    return scopeId;
  }

  private sharingOf(canvasId: string | undefined): NameSharing | undefined {
    return canvasId === undefined ? this.sharingOfFirstCanvas : this.noteById.get(canvasId)?.names;
  }
}
