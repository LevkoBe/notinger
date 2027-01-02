import { extractWrap, hashHrefOf } from "@levkobe/c7one-dev";
import type { Point, WhiteboardMove } from "@levkobe/c7one-dev/whiteboard";
import { rowsInTreeOrder, type History, type TableWriter } from "@levkobe/c7one-dev/data";
import type {
  Column,
  DatabaseRecord,
  Link,
  NewColumn,
  NewDatabaseRecord,
  NewLink,
  NewNote,
  NewNotebookSettings,
  NewView,
  Note,
  NotebookSettings,
  NotebookTables,
  View,
} from "../data/data";
import type { NameSharing } from "../data/schema";
import {
  clippingOf,
  contentIdsOf,
  FormulaRenaming,
  freePlaceOn,
  freePlaceRightOf,
  newDatabaseWidth,
  newNoteWidth,
  notesOn,
  sharingOfFirstCanvas,
  withNewIds,
  type Clipping,
} from "../derived/derived";
import { saveTexts } from "./saveTexts";

export interface NotebookAccess {
  readTables: () => NotebookTables;
  notebookTable: TableWriter<NotebookSettings, NewNotebookSettings>;
  noteTable: TableWriter<Note, NewNote>;
  linkTable: TableWriter<Link, NewLink>;
  columnTable: TableWriter<Column, NewColumn>;
  recordTable: TableWriter<DatabaseRecord, NewDatabaseRecord>;
  viewTable: TableWriter<View, NewView>;
  inOneStep: History["inOneStep"];
}

interface Deletion {
  noteIds: readonly string[];
  linkIds?: readonly string[];
  mergeKey?: string;
}

const defaultIdeaWidth = 160;

function topLeftOf(notes: readonly Note[]): Point {
  return { x: Math.min(...notes.map(({ x }) => x)), y: Math.min(...notes.map(({ y }) => y)) };
}

function centreOf(notes: readonly Note[]): Point {
  const { x: left, y: top } = topLeftOf(notes);
  const right = Math.max(...notes.map(({ x, width = defaultIdeaWidth }) => x + width));
  const bottom = Math.max(...notes.map(({ y }) => y));
  return { x: Math.round((left + right - defaultIdeaWidth) / 2), y: Math.round((top + bottom) / 2) };
}

export class NotebookCommands {
  constructor(private readonly access: NotebookAccess) {}

  create(canvasId: string | undefined, { x, y }: Point, text: string, mergeKey?: string): string {
    const insertNote = () =>
      this.access.noteTable.insert({ kind: "note", text, parentId: canvasId, x, y, width: newNoteWidth }).id;
    return this.access.inOneStep(insertNote, { mergeKey });
  }

  createDatabase(canvasId: string | undefined, { x, y }: Point, firstColumnName: string, mergeKey?: string): string {
    const { noteTable, columnTable, recordTable, inOneStep } = this.access;
    return inOneStep(
      () => {
        const { id: databaseId } = noteTable.insert({ kind: "database", text: "", parentId: canvasId, x, y, width: newDatabaseWidth });
        columnTable.insert({ databaseId, name: firstColumnName, kind: "text", position: 0 });
        recordTable.insert({ databaseId, valueByColumnId: {} });
        return databaseId;
      },
      { mergeKey },
    );
  }

  edit(id: string, text: string, mergeKey?: string): void {
    const isDatabase = this.notes.some((note) => note.id === id && note.kind === "database");
    const formulaTexts = isDatabase ? new FormulaRenaming(id, this.access.readTables()).textsAfterRenamingDatabase(text) : [];
    this.access.inOneStep(() => saveTexts(this.access.noteTable, [{ id, text }, ...formulaTexts]), { mergeKey });
  }

  move(moves: readonly WhiteboardMove[]): void {
    this.access.inOneStep(() => {
      for (const { id, x, y } of moves) this.access.noteTable.update(id, { x, y });
    });
  }

  resize(id: string, width: number): void {
    this.access.noteTable.update(id, { width });
  }

  link(fromId: string, toId: string): void {
    const isJoiningSameNotes = (link: Link) =>
      (link.fromId === fromId && link.toId === toId) || (link.fromId === toId && link.toId === fromId);
    if (!this.links.some(isJoiningSameNotes)) this.access.linkTable.insert({ fromId, toId });
  }

  labelLink(id: string, label: string): void {
    this.access.linkTable.update(id, { label: label || undefined });
  }

  shareNames(canvasId: string | undefined, names: NameSharing | undefined): void {
    if (canvasId !== undefined) this.access.noteTable.update(canvasId, { names });
    else {
      const [settings] = this.access.readTables().notebook;
      if (settings) this.access.notebookTable.update(settings.id, { names });
      else this.access.notebookTable.insert({ names });
    }
  }

  delete({ noteIds, linkIds = [], mergeKey }: Deletion): void {
    const removedNoteIds = contentIdsOf(noteIds, this.notes);
    const isRemoved = ({ id, fromId, toId }: Link) =>
      linkIds.includes(id) || removedNoteIds.has(fromId) || removedNoteIds.has(toId);
    const isInRemovedDatabase = ({ databaseId }: Column | DatabaseRecord | View) => removedNoteIds.has(databaseId);
    const { columns, records, views } = this.access.readTables();
    this.access.inOneStep(
      () => {
        for (const { id } of this.links.filter(isRemoved)) this.access.linkTable.remove(id);
        for (const { id } of records.filter(isInRemovedDatabase)) this.access.recordTable.remove(id);
        for (const { id } of views.filter(isInRemovedDatabase)) this.access.viewTable.remove(id);
        for (const { id } of columns.filter(isInRemovedDatabase)) this.access.columnTable.remove(id);
        for (const id of removedNoteIds) this.access.noteTable.remove(id);
      },
      { mergeKey },
    );
  }

  wrap(noteIds: readonly string[], mergeKey?: string): string {
    const wrappedNotes = this.notes.filter(({ id }) => noteIds.includes(id));
    const { x, y } = centreOf(wrappedNotes);
    return this.access.inOneStep(
      () => {
        const [{ parentId }] = wrappedNotes;
        const idea = this.access.noteTable.insert({ kind: "idea", text: "", parentId, x, y });
        this.moveInto(idea.id, wrappedNotes, { x: -x, y: -y });
        return idea.id;
      },
      { mergeKey },
    );
  }

  unwrap(ideaIds: readonly string[]): string[] {
    return this.access.inOneStep(() =>
      ideaIds.flatMap((ideaId) => {
        const idea = this.notes.find(({ id }) => id === ideaId);
        if (!idea) return [];
        const contents = notesOn(ideaId, this.notes);
        this.moveInto(idea.parentId, contents, idea);
        this.delete({ noteIds: [ideaId] });
        return contents.map(({ id }) => id);
      }),
    );
  }

  turnWrapIntoIdea(noteId: string, wrapId: string): void {
    const note = this.notes.find(({ id }) => id === noteId);
    const wrap = note && extractWrap(note.text, wrapId);
    if (!wrap) return;
    const { parentId } = note;
    const place = freePlaceRightOf(note, notesOn(parentId, this.notes));
    this.access.inOneStep(() => {
      const idea = this.access.noteTable.insert({ kind: "idea", text: wrap.summary, parentId, ...place });
      this.create(idea.id, { x: 0, y: 0 }, wrap.detail);
      this.access.noteTable.update(noteId, { text: wrap.textWithLinkTo(hashHrefOf(idea.id)) });
    });
  }

  paste(canvasId: string | undefined, clipping: Clipping, at: Point): string[] {
    const { notes, links, columns, records, views } = withNewIds(clipping);
    const topNotes = rowsInTreeOrder(notes, "parentId").flatMap(({ row, depth }) => (depth === 0 ? [row] : []));
    const topIds = new Set(topNotes.map(({ id }) => id));
    const corner = topLeftOf(topNotes);
    const placeOnCanvas = (note: Note): Note => ({
      ...note,
      parentId: canvasId,
      x: note.x - corner.x + at.x,
      y: note.y - corner.y + at.y,
    });
    this.access.inOneStep(() => {
      this.access.noteTable.insertRows(notes.map((note) => (topIds.has(note.id) ? placeOnCanvas(note) : note)));
      this.access.linkTable.insertRows(links);
      this.access.columnTable.insertRows(columns);
      this.access.recordTable.insertRows(records);
      this.access.viewTable.insertRows(views);
    });
    return [...topIds];
  }

  duplicate(noteIds: readonly string[], offset: Point): string[] {
    const duplicatedNotes = this.notes.filter(({ id }) => noteIds.includes(id));
    if (duplicatedNotes.length === 0) return [];
    const [{ parentId }] = duplicatedNotes;
    const { x, y } = topLeftOf(duplicatedNotes);
    const place = { x: x + offset.x, y: y + offset.y };
    return this.paste(parentId, clippingOf(noteIds, this.access.readTables()), place);
  }

  importInto(canvasId: string | undefined, summary: string, importedTables: NotebookTables): string {
    const place = freePlaceOn(notesOn(canvasId, this.notes));
    return this.access.inOneStep(() => {
      const idea = this.access.noteTable.insert({
        kind: "idea",
        text: summary,
        parentId: canvasId,
        names: sharingOfFirstCanvas(importedTables),
        ...place,
      });
      this.paste(idea.id, importedTables, { x: 0, y: 0 });
      return idea.id;
    });
  }

  private get notes(): readonly Note[] {
    return this.access.readTables().notes;
  }

  private get links(): readonly Link[] {
    return this.access.readTables().links;
  }

  private moveInto(parentId: string | undefined, notes: readonly Note[], offset: Point): void {
    for (const { id, x, y } of notes) this.access.noteTable.update(id, { parentId, x: x + offset.x, y: y + offset.y });
  }
}
