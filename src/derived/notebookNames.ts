import { formulaRangesOf, rememberedPerObject } from "@levkobe/c7one-dev";
import { formulaNameOf, FormulaScope, isSameFormulaName, readFormula, type Formula, type FormulaEntry } from "@levkobe/c7one-dev/formulas";
import type { Note, NotebookTables } from "../data/data";
import type { ColumnKind } from "../data/schema";
import { DatabaseValues, type LanguageTexts } from "./databaseValues";
import { NameScopes } from "./nameScopes";
import { storedViewsOf } from "./views";

export type NamingTables = Omit<NotebookTables, "links">;

export interface PlacedName {
  name: string;
  note: Note;
  definition?: Formula;
}

export interface ColumnName {
  name: string;
  kind: ColumnKind;
}

type ColumnEntry = ColumnName & Extract<FormulaEntry, { value: unknown }>;

const definitionsIn = rememberedPerObject((note: Note): readonly PlacedName[] =>
  formulaRangesOf(note.text).flatMap(({ formula }) => {
    const definition = readFormula(formula);
    return definition.definedName ? [{ name: definition.definedName, note, definition }] : [];
  }),
);

function placedNamesIn(note: Note): readonly PlacedName[] {
  if (note.kind === "note") return definitionsIn(note);
  const name = note.kind === "database" ? formulaNameOf(note.text) : "";
  return name ? [{ name, note }] : [];
}

function columnEntriesOf({ name: databaseName, note: { id } }: PlacedName, tables: NamingTables, texts: LanguageTexts): ColumnEntry[] {
  const database = new DatabaseValues(id, tables, texts);
  const sources = [undefined, ...storedViewsOf(id, tables.views).filter(({ name = "" }) => formulaNameOf(name) !== "")];
  return sources.flatMap((view) =>
    database.columns.flatMap((column) => {
      const columnName = formulaNameOf(column.name);
      const path = view ? [databaseName, formulaNameOf(view.name!), columnName] : [databaseName, columnName];
      return columnName ? [{ name: path.join("."), kind: column.kind, value: () => database.valuesOf(column, view) }] : [];
    }),
  );
}

export class NamesOfScope {
  readonly formulaScope: FormulaScope;
  readonly columnNames: readonly ColumnName[];

  constructor(
    readonly scopeId: string | undefined,
    readonly placedNames: readonly PlacedName[],
    tables: NamingTables,
    texts: LanguageTexts,
  ) {
    const columnEntries = placedNames
      .filter(({ note }) => note.kind === "database")
      .flatMap((database) => columnEntriesOf(database, tables, texts));
    const definitionEntries = placedNames.flatMap(({ name, definition }) => (definition ? [{ name, formula: definition }] : []));
    this.columnNames = columnEntries;
    this.formulaScope = new FormulaScope([...columnEntries, ...definitionEntries]);
  }
}

export class NotebookNames {
  private readonly scopes: NameScopes;
  private readonly placedNamesByScopeId = new Map<string | undefined, PlacedName[]>();
  private readonly namesByScopeId = new Map<string | undefined, NamesOfScope>();

  constructor(
    private readonly tables: NamingTables,
    private readonly texts: LanguageTexts,
  ) {
    this.scopes = new NameScopes(tables);
    for (const note of tables.notes) {
      const placedNames = placedNamesIn(note);
      if (placedNames.length === 0) continue;
      const scopeId = this.scopes.scopeIdOf(note.parentId);
      const knownNames = this.placedNamesByScopeId.get(scopeId);
      if (knownNames) knownNames.push(...placedNames);
      else this.placedNamesByScopeId.set(scopeId, [...placedNames]);
    }
  }

  namesOn(canvasId: string | undefined): NamesOfScope {
    const scopeId = this.scopes.scopeIdOf(canvasId);
    const knownNames = this.namesByScopeId.get(scopeId);
    if (knownNames) return knownNames;
    const names = new NamesOfScope(scopeId, this.placedNamesByScopeId.get(scopeId) ?? [], this.tables, this.texts);
    this.namesByScopeId.set(scopeId, names);
    return names;
  }

  noteInOtherScopeNaming(usedName: string, canvasId: string | undefined): Note | undefined {
    const [firstPart] = usedName.split(".");
    const isNamedSo = ({ name }: PlacedName) => isSameFormulaName(name, firstPart);
    if (this.namesOn(canvasId).placedNames.some(isNamedSo)) return undefined;
    return [...this.placedNamesByScopeId.values()].flat().find(isNamedSo)?.note;
  }
}
