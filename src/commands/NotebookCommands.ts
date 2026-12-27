import { extractWrap, hashHrefOf } from "@levkobe/c7one-dev";
import type { Point, WhiteboardMove } from "@levkobe/c7one-dev/whiteboard";
import { rowsInTreeOrder, type History, type TableWriter } from "@levkobe/c7one-dev/data";
import type { Link, NewLink, NewNote, Note } from "../data/data";
import { contentIdsOf, freePlaceRightOf, newNoteWidth, notesOn, type Clipping } from "../derived/derived";

export interface NotebookAccess {
  readTables: () => { notes: readonly Note[]; links: readonly Link[] };
  noteTable: TableWriter<Note, NewNote>;
  linkTable: TableWriter<Link, NewLink>;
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

  edit(id: string, text: string, mergeKey?: string): void {
    this.access.inOneStep(() => this.access.noteTable.update(id, { text }), { mergeKey });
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

  delete({ noteIds, linkIds = [], mergeKey }: Deletion): void {
    const removedNoteIds = contentIdsOf(noteIds, this.notes);
    const isRemoved = ({ id, fromId, toId }: Link) =>
      linkIds.includes(id) || removedNoteIds.has(fromId) || removedNoteIds.has(toId);
    this.access.inOneStep(
      () => {
        for (const { id } of this.links.filter(isRemoved)) this.access.linkTable.remove(id);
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

  paste(canvasId: string | undefined, { notes, links }: Clipping, at: Point): string[] {
    const notesByDepth = rowsInTreeOrder(notes, "parentId");
    const corner = topLeftOf(notesByDepth.filter(({ depth }) => depth === 0).map(({ row }) => row));
    const newIdById = new Map<string, string>();
    return this.access.inOneStep(() => {
      const pastedIds = notesByDepth.flatMap(({ row: { id, ...note }, depth }) => {
        const isInsideIdea = depth > 0;
        const place = isInsideIdea
          ? { parentId: newIdById.get(note.parentId!) }
          : { parentId: canvasId, x: note.x - corner.x + at.x, y: note.y - corner.y + at.y };
        const { id: newId } = this.access.noteTable.insert({ ...note, ...place });
        newIdById.set(id, newId);
        return isInsideIdea ? [] : [newId];
      });
      for (const { fromId, toId, label } of links) {
        this.access.linkTable.insert({ fromId: newIdById.get(fromId)!, toId: newIdById.get(toId)!, label });
      }
      return pastedIds;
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
