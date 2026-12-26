import type { Entries, ItemEntry, Shortcut } from "@levkobe/c7one-dev";
import type { Point } from "@levkobe/c7one-dev/whiteboard";
import {
  ClipboardPaste,
  Copy,
  CornerLeftUp,
  FilePlus,
  FoldVertical,
  Group,
  LogIn,
  Pencil,
  Scissors,
  Tag,
  Trash2,
  UnfoldVertical,
  Ungroup,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Note } from "../../data/data";
import { everyIdeaIn, nextIdeasToOpen, notesOn, visibleLinksOn, type VisibleLink } from "../../derived/derived";
import type { useI18n } from "../../i18n/i18n";
import type { CanvasScreen, CanvasSelection } from "./canvasScreen";

export type Translate = ReturnType<typeof useI18n>["t"];

const browserZoomShortcuts: readonly Shortcut[] = ["Ctrl++", "Ctrl+-", "Ctrl+Shift++", "Ctrl+Shift+-"];

export const entriesKeepingBrowserZoom: Entries = browserZoomShortcuts.map((shortcut) => ({
  label: shortcut,
  shortcut,
  onSelect: () => undefined,
}));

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
      { label: t("canvas.newNote"), icon: FilePlus, onSelect: () => this.screen.startNote(this.canvasId, this.at) },
      this.pasteEntry,
      "-",
      { label: t("canvas.zoomIn"), icon: ZoomIn, shortcut: "Ctrl++", repeatable: true, onSelect: () => this.view?.zoomIn() },
      { label: t("canvas.zoomOut"), icon: ZoomOut, shortcut: "Ctrl+-", repeatable: true, onSelect: () => this.view?.zoomOut() },
      ...this.everythingEntries,
      ...this.goUpEntries,
    ];
  }

  private get openingEntries(): ItemEntry[] {
    const { t, screen } = this;
    if (this.selectedNotes.length !== 1) return [];
    const [{ id, kind }] = this.selectedNotes;
    const edit = () => screen.editNote({ id });
    if (kind === "note") return [{ label: t("note.edit"), icon: Pencil, shortcut: "Enter", onSelect: edit }];
    return [
      { label: t("idea.enter"), icon: LogIn, shortcut: "Enter", onSelect: () => screen.enter(id) },
      { label: t("idea.editSummary"), icon: Pencil, onSelect: edit },
    ];
  }

  private get openEntry(): ItemEntry {
    const { openIdeas, notes } = this.screen;
    return this.entryOpening(nextIdeasToOpen(this.selectedIdeas, notes, openIdeas.isOpen), this.t("idea.open"), "Ctrl++");
  }

  private get closeOrWrapEntry(): ItemEntry {
    const openIds = this.selectedIdeaIds.filter(this.screen.openIdeas.isOpen);
    if (openIds.length > 0) return this.entryClosing(openIds, this.t("idea.close"), "Ctrl+-");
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
    const { openIdeas, notes } = this.screen;
    const affectedNotes = this.selectedNotes.length > 0 ? this.selectedNotes : this.notesHere;
    const ideaIds = everyIdeaIn(affectedNotes.map(({ id }) => id), notes);
    const closedIds = ideaIds.filter((id) => !openIdeas.isOpen(id));
    const openIds = ideaIds.filter(openIdeas.isOpen);
    return [
      this.entryOpening(closedIds, this.t("idea.openEverything"), "Ctrl+Shift++"),
      this.entryClosing(openIds, this.t("idea.closeEverything"), "Ctrl+Shift+-"),
    ];
  }

  private entryOpening(ideaIds: readonly string[], label: string, shortcut: Shortcut): ItemEntry {
    const onSelect = () => this.screen.openIdeas.open(ideaIds);
    return { label, icon: UnfoldVertical, shortcut, disabled: ideaIds.length === 0, onSelect };
  }

  private entryClosing(ideaIds: readonly string[], label: string, shortcut: Shortcut): ItemEntry {
    const onSelect = () => this.screen.openIdeas.close(ideaIds);
    return { label, icon: FoldVertical, shortcut, disabled: ideaIds.length === 0, onSelect };
  }

  private get unwrapEntries(): ItemEntry[] {
    if (this.selectedIdeas.length === 0) return [];
    const { commands, select } = this.screen;
    const unwrapSelected = () => select(this.canvasId, commands.unwrap(this.selectedIdeaIds));
    return [{ label: this.t("idea.unwrap"), icon: Ungroup, onSelect: unwrapSelected }];
  }

  private get copyingEntries(): ItemEntry[] {
    const { copy, cut } = this.screen;
    const write = (text: string) => void navigator.clipboard.writeText(text);
    return [
      { label: this.t("canvas.copy"), icon: Copy, shortcut: "Ctrl+C", onSelect: () => write(copy(this.selectedNoteIds)) },
      { label: this.t("canvas.cut"), icon: Scissors, shortcut: "Ctrl+X", onSelect: () => write(cut(this.selectedNoteIds)) },
    ];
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
    const closePeek = () => {
      screen.openIdeas.close([canvasId]);
      screen.select(parentId, [canvasId]);
    };
    const goUp = canvasId === screen.screenCanvasId ? () => screen.enter(parentId) : closePeek;
    return [{ label: this.t("canvas.goUp"), icon: CornerLeftUp, shortcut: "Esc", onSelect: goUp }];
  }

  private get view() {
    return this.screen.viewByCanvas.get(this.canvasId);
  }

  private get at(): Point {
    return this.place ?? this.view?.centre() ?? { x: 0, y: 0 };
  }
}
