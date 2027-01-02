import { useMemo } from "react";
import { Whiteboard, type Point, type WhiteboardItem, type WhiteboardView } from "@levkobe/c7one-dev/whiteboard";
import type { Note } from "../../data/data";
import { notesOn, visibleLinksOn, type VisibleLink } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import { CanvasEntries } from "./canvasEntries";
import { useCanvasScreen } from "./canvasScreen";
import { DatabaseCard } from "./DatabaseCard";
import { IdeaPeek, IdeaTag } from "./Idea";
import { NoteCard } from "./NoteCard";

interface CanvasItem extends WhiteboardItem {
  note: Note;
}

const nothingSelected: readonly string[] = [];

function CanvasItemContent({ note }: { note: Note }) {
  const { openIdeas } = useCanvasScreen();
  if (note.kind === "note") return <NoteCard note={note} />;
  if (note.kind === "database") return <DatabaseCard database={note} />;
  return openIdeas.isOpen(note.id) ? (
    <IdeaPeek idea={note}>
      <CanvasView canvasId={note.id} />
    </IdeaPeek>
  ) : (
    <IdeaTag idea={note} />
  );
}

function renderCanvasItem({ note }: CanvasItem) {
  return <CanvasItemContent note={note} />;
}

export function CanvasView({ canvasId }: { canvasId: string | undefined }) {
  const { t } = useI18n();
  const screen = useCanvasScreen();
  const { notes, links, commands, openIdeas, selection, select, draft } = screen;
  const { peekSizeByIdea } = openIdeas;

  const items = useMemo(() => {
    const shownNotes = notesOn(canvasId, draft ? [...notes.filter(({ id }) => id !== draft.savedId), draft.note] : notes);
    return shownNotes.map((note): CanvasItem => {
      const { id, x, y, width } = note;
      const peekSize = note.kind === "idea" ? peekSizeByIdea[id] : undefined;
      return { id, note, x, y, width, ...(peekSize && { ...peekSize, isHeightResizable: true, isRaised: true }) };
    });
  }, [canvasId, notes, draft, peekSizeByIdea]);
  const visibleLinks = useMemo(() => visibleLinksOn(canvasId, notes, links), [canvasId, notes, links]);

  const isActive = selection.canvasId === canvasId;
  const menuOfSelected = ({ id }: CanvasItem | VisibleLink, at: Point) => {
    const selectedIds = isActive && selection.selectedIds.includes(id) ? selection.selectedIds : [id];
    return new CanvasEntries(screen, t, { canvasId, selectedIds }, at).all;
  };
  const rememberView = (view: WhiteboardView | null) => {
    if (view) screen.viewByCanvas.set(canvasId, view);
    else screen.viewByCanvas.delete(canvasId);
  };

  return (
    <Whiteboard
      items={items}
      links={visibleLinks}
      renderItem={renderCanvasItem}
      emptyMessage={t("canvas.empty")}
      menu={(at) => new CanvasEntries(screen, t, { canvasId, selectedIds: nothingSelected }, at).all}
      itemMenu={menuOfSelected}
      linkMenu={menuOfSelected}
      onCreate={(at) => screen.startNote(canvasId, at)}
      onOpen={({ id, note }) => (note.kind === "note" ? screen.editNote({ id }) : screen.enter(id))}
      onMove={(moves) => commands.move(moves)}
      onResize={({ id }, size) => (openIdeas.isOpen(id) ? openIdeas.resizePeek(id, size) : commands.resize(id, size.width))}
      onLink={(fromId, toId) => commands.link(fromId, toId)}
      onCopy={screen.copy}
      onCut={screen.cut}
      onPaste={(text, at) => screen.paste(canvasId, text, at)}
      selectedIds={isActive ? selection.selectedIds : nothingSelected}
      onSelectedIdsChange={(ids) => select(canvasId, ids)}
      isActive={isActive}
      onActivate={() => select(canvasId, nothingSelected)}
      viewRef={rememberView}
    />
  );
}
