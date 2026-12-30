import { formulaRangesOf } from "@levkobe/c7one-dev";
import { formulaNameOf, isSameFormulaName, withRenamedNames } from "@levkobe/c7one-dev/formulas";
import type { Column, Note, NotebookTables, View } from "../data/data";
import { NameScopes } from "./nameScopes";

type Path = readonly string[];
type RenamedPath = (path: Path) => Path;

export type ChangedText = Pick<Note, "id" | "text">;

interface Rename {
  from: string;
  to: string;
}

const bracketLength = 2;

function textWithRenamedNames(text: string, renamedPath: RenamedPath): string {
  return formulaRangesOf(text).reduceRight((changedText, { from, to }) => {
    const formula = changedText.slice(from + bracketLength, to - bracketLength);
    return changedText.slice(0, from + bracketLength) + withRenamedNames(formula, renamedPath) + changedText.slice(to - bracketLength);
  }, text);
}

function renameOf(label: string | undefined, newLabel: string | undefined, otherLabels: readonly (string | undefined)[]): Rename | null {
  const [from, to] = [label, newLabel].map((anyLabel = "") => formulaNameOf(anyLabel));
  const isTaken = (name: string) => otherLabels.some((otherLabel = "") => isSameFormulaName(formulaNameOf(otherLabel), name));
  return from === "" || to === "" || from === to || isTaken(from) || isTaken(to) ? null : { from, to };
}

export class FormulaRenaming {
  private readonly notesInScope: readonly Note[];
  private readonly database: Note | undefined;
  private readonly namesOfOtherDatabases: readonly string[];

  constructor(
    databaseId: string,
    private readonly tables: NotebookTables,
  ) {
    const { notes } = tables;
    const scopes = new NameScopes(tables);
    this.database = notes.find(({ id }) => id === databaseId);
    const scopeId = scopes.scopeIdOf(this.database?.parentId);
    this.notesInScope = notes.filter(({ parentId }) => scopes.scopeIdOf(parentId) === scopeId);
    this.namesOfOtherDatabases = this.notesInScope
      .filter(({ id, kind }) => kind === "database" && id !== databaseId)
      .map(({ text }) => text);
  }

  textsAfterRenamingDatabase(newName: string): ChangedText[] {
    const rename = renameOf(this.database?.text, newName, this.namesOfOtherDatabases);
    if (!rename) return [];
    return this.changedTexts(([databaseName, ...rest]) => [rename.to, ...rest], rename.from);
  }

  textsAfterRenamingColumn({ id, databaseId, name }: Column, newName: string): ChangedText[] {
    const otherColumns = this.tables.columns.filter((column) => column.databaseId === databaseId && column.id !== id);
    const rename = renameOf(name, newName, otherColumns.map((column) => column.name));
    if (!rename) return [];
    return this.changedTextsInDatabase((path) =>
      isSameFormulaName(path[path.length - 1], rename.from) ? [...path.slice(0, -1), rename.to] : path,
    );
  }

  textsAfterRenamingView({ id, databaseId, name }: View, newName: string | undefined): ChangedText[] {
    const otherViews = this.tables.views.filter((view) => view.databaseId === databaseId && view.id !== id);
    const rename = renameOf(name, newName, otherViews.map((view) => view.name));
    if (!rename) return [];
    return this.changedTextsInDatabase((path) =>
      path.length === 3 && isSameFormulaName(path[1], rename.from) ? [path[0], rename.to, path[2]] : path,
    );
  }

  private changedTextsInDatabase(renamedPath: RenamedPath): ChangedText[] {
    const databaseName = formulaNameOf(this.database?.text ?? "");
    const isNameUnique = !this.namesOfOtherDatabases.some((name) => isSameFormulaName(formulaNameOf(name), databaseName));
    return databaseName !== "" && isNameUnique ? this.changedTexts(renamedPath, databaseName) : [];
  }

  private changedTexts(renamedPath: RenamedPath, databaseName: string): ChangedText[] {
    const isInDatabase = (path: Path) => path.length > 1 && isSameFormulaName(path[0], databaseName);
    return this.notesInScope.flatMap(({ id, kind, text }) => {
      if (kind !== "note") return [];
      const changedText = textWithRenamedNames(text, (path) => (isInDatabase(path) ? renamedPath(path) : path));
      return changedText === text ? [] : [{ id, text: changedText }];
    });
  }
}
