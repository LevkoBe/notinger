import { useMemo, useRef, useState } from "react";
import { withUnixLineEnds } from "@levkobe/c7one-dev";
import type { WhiteboardView } from "@levkobe/c7one-dev/whiteboard";
import { useRows, type Note } from "../../data/data";
import { newNoteWidth, useNotebookCommands } from "../../commands/commands";
import { clippingOf, nearestShownCanvas, noteByIdOf, notesOn, pathBetween, visibleLinksOn, type Clipping } from "../../derived/derived";
import type { CanvasScreen, CanvasSelection, EditedNote } from "./canvasScreen";
import { useOpenIdeas } from "./useOpenIdeas";

interface CanvasScreenOptions {
  screenCanvasId: string | undefined;
  enter: CanvasScreen["enter"];
}

const draftNoteId = "draft";

let lastClippingInThisTab: Clipping | undefined;

export function useCanvasScreenState({ screenCanvasId, enter }: CanvasScreenOptions): CanvasScreen {
  const notes = useRows("notes");
  const links = useRows("links");
  const commands = useNotebookCommands();
  const openIdeas = useOpenIdeas(notes);
  const viewByCanvasRef = useRef(new Map<string | undefined, WhiteboardView>());
  const [draftNote, setDraftNote] = useState<Note>();
  const [editedNote, editNote] = useState<EditedNote>();
  const [labelledLinkId, labelLink] = useState<string>();
  const [lastSelection, setLastSelection] = useState<CanvasSelection>({ canvasId: screenCanvasId, selectedIds: [] });

  const select: CanvasScreen["select"] = (canvasId, selectedIds) => setLastSelection({ canvasId, selectedIds });
  const selection = useMemo((): CanvasSelection => {
    const { canvasId, selectedIds } = lastSelection;
    const shownCanvasId = nearestShownCanvas(canvasId, screenCanvasId, notes, openIdeas.isOpen);
    if (shownCanvasId !== canvasId) return { canvasId: shownCanvasId, selectedIds: [] };
    if (selectedIds.length === 0) return { canvasId, selectedIds };
    const shownIds = new Set([...notesOn(canvasId, notes), ...visibleLinksOn(canvasId, notes, links)].map(({ id }) => id));
    return { canvasId, selectedIds: selectedIds.filter((id) => shownIds.has(id)) };
  }, [lastSelection, screenCanvasId, notes, links, openIdeas.peekWidthByIdea]);

  const copy = (ids: readonly string[]) => {
    const clipping = clippingOf(ids, notes, links);
    if (clipping.notes.length > 0) lastClippingInThisTab = clipping;
    return clipping.markdown;
  };

  const goTo = (noteId: string) => {
    const noteById = noteByIdOf(notes);
    const note = noteById.get(noteId);
    if (!note) return;
    const ideasOnTheWay = pathBetween(screenCanvasId, note, noteById);
    openIdeas.open(ideasOnTheWay.map(({ id }) => id));
    select(note.parentId, [noteId]);
    for (const { id, parentId } of [...ideasOnTheWay, note]) viewByCanvasRef.current.get(parentId)?.reveal(id);
  };

  return {
    screenCanvasId,
    notes,
    links,
    commands,
    openIdeas,
    selection,
    select,
    draftNote,
    startNote: (parentId, { x, y }) => {
      select(parentId, []);
      setDraftNote({ id: draftNoteId, kind: "note", text: "", parentId, x, y, width: newNoteWidth });
    },
    finishDraft: (text) => {
      setDraftNote(undefined);
      if (draftNote && text) select(draftNote.parentId, [commands.create(draftNote.parentId, draftNote, text)]);
    },
    editedNote,
    editNote,
    labelledLinkId,
    labelLink,
    copy,
    cut: (ids) => {
      const markdown = copy(ids);
      commands.delete({ noteIds: ids });
      return markdown;
    },
    paste: (canvasId, text, at) => {
      const markdown = withUnixLineEnds(text);
      if (markdown.trim() === "") return;
      const isCopiedHere = markdown === lastClippingInThisTab?.markdown;
      const pastedIds = isCopiedHere
        ? commands.paste(canvasId, lastClippingInThisTab!, at)
        : [commands.create(canvasId, at, markdown.trim())];
      select(canvasId, pastedIds);
    },
    goTo,
    enter,
    viewByCanvas: viewByCanvasRef.current,
  };
}
