import type { History, RowArrangement, TableWriter } from "@levkobe/c7one-dev/data";
import type { NewView, NotebookTables, View } from "../data/data";
import { defaultViewOf, positionAfter, storedViewsOf, viewsOf } from "../derived/derived";
import { swapPositions } from "./swapPositions";

export interface ViewAccess {
  readTables: () => NotebookTables;
  viewTable: TableWriter<View, NewView>;
  inOneStep: History["inOneStep"];
}

export class ViewCommands {
  constructor(private readonly access: ViewAccess) {}

  addView(databaseId: string, name: string): string {
    return this.access.inOneStep(() => {
      this.storeDefaultView(databaseId);
      const position = positionAfter(viewsOf(databaseId, this.views));
      return this.access.viewTable.insert({ databaseId, name, arrangement: {}, position }).id;
    });
  }

  renameView(view: View, name: string): void {
    this.change(view, { name });
  }

  changeArrangement(view: View, arrangement: RowArrangement): void {
    this.change(view, { arrangement });
  }

  swapViews(view: View, otherView: View): void {
    this.access.inOneStep(() => swapPositions(this.access.viewTable, view, otherView));
  }

  deleteView(id: string): void {
    this.access.viewTable.remove(id);
  }

  private change({ id, databaseId }: View, changes: Partial<NewView>): void {
    this.access.inOneStep(() => {
      this.storeDefaultView(databaseId);
      this.access.viewTable.update(id, changes);
    });
  }

  private storeDefaultView(databaseId: string): void {
    if (storedViewsOf(databaseId, this.views).length > 0) return;
    this.access.viewTable.insertRows([defaultViewOf(databaseId)]);
  }

  private get views(): readonly View[] {
    return this.access.readTables().views;
  }
}
