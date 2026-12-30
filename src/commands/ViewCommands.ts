import type { History, RowArrangement, TableWriter } from "@levkobe/c7one-dev/data";
import type { NewNote, NewView, Note, NotebookTables, View } from "../data/data";
import { defaultViewOf, FormulaRenaming, positionAfter, storedViewsOf, viewsOf } from "../derived/derived";
import type { DatabaseCommands } from "./DatabaseCommands";
import { saveTexts } from "./saveTexts";
import { swapPositions } from "./swapPositions";

export interface ViewAccess {
  readTables: () => NotebookTables;
  noteTable: TableWriter<Note, NewNote>;
  viewTable: TableWriter<View, NewView>;
  inOneStep: History["inOneStep"];
  addColumn: DatabaseCommands["addColumn"];
}

export interface ViewSettings extends Pick<NewView, "name" | "kind" | "groupColumnId"> {
  newGroupColumn?: { name: string; choices: string[] };
}

export class ViewCommands {
  constructor(private readonly access: ViewAccess) {}

  addView(databaseId: string, settings: ViewSettings): string {
    return this.access.inOneStep(() => {
      this.storeDefaultView(databaseId);
      const position = positionAfter(viewsOf(databaseId, this.views));
      const storedSettings = this.withGroupColumn(databaseId, settings);
      return this.access.viewTable.insert({ databaseId, ...storedSettings, arrangement: {}, position }).id;
    });
  }

  changeView(view: View, settings: ViewSettings): void {
    const renaming = new FormulaRenaming(view.databaseId, this.access.readTables());
    this.access.inOneStep(() => {
      saveTexts(this.access.noteTable, renaming.textsAfterRenamingView(view, settings.name));
      this.change(view, this.withGroupColumn(view.databaseId, settings));
    });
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

  private withGroupColumn(databaseId: string, { newGroupColumn, ...settings }: ViewSettings): Partial<NewView> {
    if (!newGroupColumn) return settings;
    return { ...settings, groupColumnId: this.access.addColumn(databaseId, { ...newGroupColumn, kind: "choice" }) };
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
