import { writeToClipboard, type ClipboardContent, type Entries, type ItemEntry, type Shortcut } from "@levkobe/c7one-dev";
import type { Point } from "@levkobe/c7one-dev/whiteboard";
import {
  ClipboardPaste,
  Copy,
  CopyPlus,
  CornerLeftUp,
  FileText,
  FilePlus,
  FoldVertical,
  Group,
  Maximize2,
  Pencil,
  Scissors,
  Table2,
  Tag,
  Trash2,
  UnfoldVertical,
  Ungroup,
  Variable,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Note } from "../../data/data";
import { contentsOf, wrapIdsOf, nextIdeasToOpen, notesOn, visibleLinksOn, type VisibleLink } from "../../derived/derived";
import type { useI18n } from "../../i18n/i18n";
import type { CanvasScreen, CanvasSelection } from "./canvasScreen";

export type Translate = ReturnType<typeof useI18n>["t"];

const browserShortcuts: readonly Shortcut[] = ["Ctrl+D", "Ctrl++", "Ctrl+-", "Ctrl+Shift++", "Ctrl+Shift+-"];

export const entriesBlockingBrowserShortcuts: Entries = browserShortcuts.map((shortcut) => ({
  label: shortcut,
  shortcut,
  onSelect: () => undefined,
}));

const duplicateOffset = 30;

export class CanvasEntries {
  private readonly canvasId: string | undefined;
  private readonly notesHere: Note[];
  private readonly selectedNotes: Note[];
  private readonly selectedNoteIds: string[];
  private readonly selectedIdeas: Note[];
  private readonly selectedIdeaIds: string[];
  private readonly selectedLinks: VisibleLink[];

  constructor(
    private readonly screen: CanvasScreen,
    private readonly t: Translate,
    { canvasId, selectedIds }: CanvasSelection,
    private readonly place?: Point,
  ) {
    const selectedIdSet = new Set(selectedIds);
    this.canvasId = canvasId;
    this.notesHere = notesOn(canvasId, screen.notes);
    this.selectedNotes = this.notesHere.filter(({ id }) => selectedIdSet.has(id));
    this.selectedNoteIds = this.selectedNotes.map(({ id }) => id);
    this.selectedIdeas = this.selectedNotes.filter(({ kind }) => kind === "idea");
    this.selectedIdeaIds = this.selectedIdeas.map(({ id }) => id);
    this.selectedLinks = visibleLinksOn(canvasId, screen.notes, screen.links).filter(({ id }) => selectedIdSet.has(id));
  }

  get all(): Entries {
    if (this.selectedNotes.length > 0) return this.ofNotes;
    if (this.selectedLinks.length > 0) return this.ofLinks;
    return this.ofEmptySpace;
  }

  private get ofNotes(): Entries {
    return [
      ...this.openingEntries,
      "-",
      this.openEntry,
      this.closeOrWrapEntry,
      ...this.everythingEntries,
      ...this.unwrapEntries,
      "-",
      ...this.copyingEntries,
      this.pasteEntry,
      "-",
      this.clearSelectionEntry,
      this.deleteEntry,
    ];
  }

  private get ofLinks(): Entries {
    return [...this.labelEntries, "-", this.clearSelectionEntry, this.deleteEntry];
  }

  private get ofEmptySpace(): Entries {
    const { t } = this;
    return [
      ...this.enterPeekedEntries,
      { label: t("canvas.newNote"), icon: FilePlus, onSelect: () => this.screen.startNote(this.canvasId, this.at) },
      { label: t("canvas.newDatabase"), icon: Table2, onSelect: () => this.screen.startDatabase(this.canvasId, this.at) },
      this.pasteEntry,
      "-",
      { label: t("canvas.zoomIn"), icon: ZoomIn, shortcut: "Ctrl++", repeatable: true, onSelect: () => this.view?.zoomIn() },
      { label: t("canvas.zoomOut"), icon: ZoomOut, shortcut: "Ctrl+-", repeatable: true, onSelect: () => this.view?.zoomOut() },
      ...this.everythingEntries,
      this.namesEntryOf(this.canvasId),
      ...this.goUpEntries,
    ];
  }

  private get openingEntries(): ItemEntry[] {
    const { t, screen } = this;
    if (this.selectedNotes.length !== 1) return [];
    const [{ id, kind }] = this.selectedNotes;
    const edit = () => screen.editNote({ id });
    if (kind === "note") {
      return [
        { label: t("note.openAsDocument"), icon: FileText, shortcut: "Enter", onSelect: () => screen.enter(id) },
        { label: t("note.edit"), icon: Pencil, onSelect: edit },
      ];
    }
    if (kind === "database") {
      return [
        { label: t("database.open"), icon: Table2, shortcut: "Enter", onSelect: () => screen.enter(id) },
        { label: t("database.rename"), icon: Pencil, onSelect: edit },
      ];
    }
    return [
      this.enterEntryOf(id),
      { label: t("idea.editSummary"), icon: Pencil, onSelect: edit },
      this.namesEntryOf(id),
    ];
  }

  private enterEntryOf(ideaId: string): ItemEntry {
    return { label: this.t("idea.enter"), icon: Maximize2, shortcut: "Enter", onSelect: () => this.screen.enter(ideaId) };
  }

  private get enterPeekedEntries(): Entries {
    const { canvasId } = this;
    return canvasId === undefined || canvasId === this.screen.screenCanvasId ? [] : [this.enterEntryOf(canvasId), "-"];
  }

  private namesEntryOf(canvasId: string | undefined): ItemEntry {
    return { label: this.t("names.open"), icon: Variable, onSelect: () => this.screen.listNames({ canvasId }) };
  }

  private get openEntry(): ItemEntry {
    const { openIdeas, notes } = this.screen;
    const ideaIds = nextIdeasToOpen(this.selectedIdeas, notes, openIdeas.isOpen);
    return {
      label: this.t("idea.open"),
      icon: UnfoldVertical,
      shortcut: "Ctrl++",
      disabled: ideaIds.length === 0,
      onSelect: () => openIdeas.open(ideaIds),
    };
  }

  private get closeOrWrapEntry(): ItemEntry {
    const { openIdeas } = this.screen;
    const openIds = this.selectedIdeaIds.filter(openIdeas.isOpen);
    if (openIds.length > 0) {
      return { label: this.t("idea.close"), icon: FoldVertical, shortcut: "Ctrl+-", onSelect: () => openIdeas.close(openIds) };
    }
    const isAlreadyWrapped = this.selectedNotes.length === 1 && this.selectedIdeas.length === 1;
    return {
      label: this.t("idea.wrap"),
      icon: Group,
      shortcut: "Ctrl+-",
      disabled: isAlreadyWrapped,
      onSelect: () => this.wrapSelected(),
    };
  }

  private wrapSelected() {
    const { commands, select, editNote } = this.screen;
    const mergeKey = crypto.randomUUID();
    const id = commands.wrap(this.selectedNoteIds, mergeKey);
    select(this.canvasId, [id]);
    editNote({ id, mergeKey });
  }

  private get everythingEntries(): ItemEntry[] {
    const { openIdeas, openWraps, notes } = this.screen;
    const affectedNotes = this.selectedNotes.length > 0 ? this.selectedNotes : this.notesHere;
    const contents = contentsOf(affectedNotes.map(({ id }) => id), notes);
    const ideaIds = contents.filter(({ kind }) => kind === "idea").map(({ id }) => id);
    const wrappedNotes = contents.filter((note) => note.kind === "note" && wrapIdsOf(note).length > 0);
    const foldStates = [...ideaIds.map(openIdeas.isOpen), ...wrappedNotes.flatMap((note) => this.wrapStatesIn(note))];
    const setOpenWraps = (openIdsIn: (note: Note) => readonly string[]) =>
      openWraps.setOpenIds(Object.fromEntries(wrappedNotes.map((note) => [note.id, openIdsIn(note)])));
    return [
      {
        label: this.t("idea.openEverything"),
        icon: UnfoldVertical,
        shortcut: "Ctrl+Shift++",
        disabled: foldStates.every((isOpen) => isOpen),
        onSelect: () => {
          openIdeas.open(ideaIds);
          setOpenWraps(wrapIdsOf);
        },
      },
      {
        label: this.t("idea.closeEverything"),
        icon: FoldVertical,
        shortcut: "Ctrl+Shift+-",
        disabled: !foldStates.some((isOpen) => isOpen),
        onSelect: () => {
          openIdeas.close(ideaIds);
          setOpenWraps(() => []);
        },
      },
    ];
  }

  private wrapStatesIn(note: Note): boolean[] {
    const openIds = this.screen.openWraps.openIdsIn(note.id);
    return wrapIdsOf(note).map((wrapId) => openIds.includes(wrapId));
  }

  private get unwrapEntries(): ItemEntry[] {
    if (this.selectedIdeas.length === 0) return [];
    const { commands, select } = this.screen;
    const unwrapSelected = () => select(this.canvasId, commands.unwrap(this.selectedIdeaIds));
    return [{ label: this.t("idea.unwrap"), icon: Ungroup, onSelect: unwrapSelected }];
  }

  private get copyingEntries(): ItemEntry[] {
    const { copy, cut } = this.screen;
    const write = (content: ClipboardContent) => void writeToClipboard(content);
    return [
      { label: this.t("canvas.copy"), icon: Copy, shortcut: "Ctrl+C", onSelect: () => write(copy(this.selectedNoteIds)) },
      { label: this.t("canvas.cut"), icon: Scissors, shortcut: "Ctrl+X", onSelect: () => write(cut(this.selectedNoteIds)) },
      { label: this.t("canvas.duplicate"), icon: CopyPlus, shortcut: "Ctrl+D", onSelect: () => this.duplicateSelected() },
    ];
  }

  private duplicateSelected() {
    const { commands, select } = this.screen;
    select(this.canvasId, commands.duplicate(this.selectedNoteIds, this.offsetOfDuplicate));
  }

  private get offsetOfDuplicate(): Point {
    const { peekSizeByIdea } = this.screen.openIdeas;
    const peekWidths = this.selectedIdeaIds.flatMap((id) => peekSizeByIdea[id]?.width ?? []);
    if (peekWidths.length === 0) return { x: duplicateOffset, y: duplicateOffset };
    return { x: Math.max(...peekWidths) + duplicateOffset, y: 0 };
  }

  private get pasteEntry(): ItemEntry {
    const pasteHere = async () => this.screen.paste(this.canvasId, await navigator.clipboard.readText(), this.at);
    return { label: this.t("canvas.paste"), icon: ClipboardPaste, shortcut: "Ctrl+V", onSelect: () => void pasteHere() };
  }

  private get labelEntries(): ItemEntry[] {
    const [{ linkIds }] = this.selectedLinks;
    if (this.selectedLinks.length > 1 || linkIds.length > 1) return [];
    const [linkId] = linkIds;
    return [{ label: this.t("link.label"), icon: Tag, shortcut: "Enter", onSelect: () => this.screen.labelLink(linkId) }];
  }

  private get deleteEntry(): ItemEntry {
    const linkIds = this.selectedLinks.flatMap((link) => link.linkIds);
    return {
      label: this.t("canvas.delete"),
      icon: Trash2,
      tone: "error",
      shortcut: "Delete",
      onSelect: () => this.screen.commands.delete({ noteIds: this.selectedNoteIds, linkIds }),
    };
  }

  private get clearSelectionEntry(): ItemEntry {
    return {
      label: this.t("canvas.clearSelection"),
      icon: X,
      shortcut: "Esc",
      onSelect: () => this.screen.select(this.canvasId, []),
    };
  }

  private get goUpEntries(): ItemEntry[] {
    const { canvasId, screen } = this;
    if (canvasId === undefined) return [];
    const parentId = screen.notes.find(({ id }) => id === canvasId)?.parentId;
    const selectPeekedIdea = () => {
      screen.viewByCanvas.get(parentId)?.focus(canvasId);
      screen.select(parentId, [canvasId]);
    };
    const goUp = canvasId === screen.screenCanvasId ? () => screen.enter(parentId) : selectPeekedIdea;
    return [{ label: this.t("canvas.goUp"), icon: CornerLeftUp, shortcut: "Esc", onSelect: goUp }];
  }

  private get view() {
    return this.screen.viewByCanvas.get(this.canvasId);
  }

  private get at(): Point {
    return this.place ?? this.view?.centre() ?? { x: 0, y: 0 };
  }
}
