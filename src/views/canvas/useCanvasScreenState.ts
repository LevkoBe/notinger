import { useMemo, useRef, useState } from "react";
import { withUnixLineEnds } from "@levkobe/c7one-dev";
import type { WhiteboardView } from "@levkobe/c7one-dev/whiteboard";
import { useReadEveryTable, useRows } from "../../data/data";
import { useNotebookCommands } from "../../commands/commands";
import { copiedClippingOf, nearestShownCanvas, newNoteWidth, noteByIdOf, notesOn, pathBetween, visibleLinksOn, type CopiedClipping } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import { useFolds } from "../folds/folds";
import { useShortNoteLinks } from "../ideaLinks/ideaLinks";
import type { CanvasScreen, CanvasSelection, DraftNote, EditedNote, ListedNames } from "./canvasScreen";

interface CanvasScreenOptions {
  screenCanvasId: string | undefined;
  enter: CanvasScreen["enter"];
}

const draftNoteId = "draft";

let lastClippingInThisTab: CopiedClipping | undefined;

export function useCanvasScreenState({ screenCanvasId, enter }: CanvasScreenOptions): CanvasScreen {
  const { t, locale } = useI18n();
  const notes = useRows("notes");
  const links = useRows("links");
  const readTables = useReadEveryTable();
  const commands = useNotebookCommands();
  const withShortNoteLinks = useShortNoteLinks();
  const { openIdeas, openWraps } = useFolds();
  const viewByCanvasRef = useRef(new Map<string | undefined, WhiteboardView>());
  const [draft, setDraft] = useState<DraftNote>();
  const savedDraftIdRef = useRef<string>(undefined);
  const [editedNote, editNote] = useState<EditedNote>();
  const [labelledLinkId, labelLink] = useState<string>();
  const [listedNames, setListedNames] = useState<ListedNames>();
  const [lastSelection, setLastSelection] = useState<CanvasSelection>({ canvasId: screenCanvasId, selectedIds: [] });

  const select: CanvasScreen["select"] = (canvasId, selectedIds) => setLastSelection({ canvasId, selectedIds });
  const selection = useMemo((): CanvasSelection => {
    const { canvasId, selectedIds } = lastSelection;
    const shownCanvasId = nearestShownCanvas(canvasId, screenCanvasId, notes, openIdeas.isOpen);
    if (shownCanvasId !== canvasId) return { canvasId: shownCanvasId, selectedIds: [] };
    if (selectedIds.length === 0) return { canvasId, selectedIds };
    const shownIds = new Set([...notesOn(canvasId, notes), ...visibleLinksOn(canvasId, notes, links)].map(({ id }) => id));
    return { canvasId, selectedIds: selectedIds.filter((id) => shownIds.has(id)) };
  }, [lastSelection, screenCanvasId, notes, links, openIdeas.peekSizeByIdea]);

  const copy = (ids: readonly string[]) => {
    const clipping = copiedClippingOf(ids, readTables(), locale);
    if (clipping.notes.length > 0) lastClippingInThisTab = clipping;
    return { text: clipping.markdown, html: clipping.html };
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

  const startNote: CanvasScreen["startNote"] = (parentId, { x, y }) => {
    select(parentId, []);
    savedDraftIdRef.current = undefined;
    setDraft({ note: { id: draftNoteId, kind: "note", text: "", parentId, x, y, width: newNoteWidth, names: undefined } });
  };
  const startDatabase: CanvasScreen["startDatabase"] = (canvasId, at) => {
    const mergeKey = crypto.randomUUID();
    const id = commands.createDatabase(canvasId, at, t("database.firstColumn"), mergeKey);
    select(canvasId, [id]);
    editNote({ id, mergeKey });
  };
  const saveDraft: CanvasScreen["saveDraft"] = (text, mergeKey) => {
    if (!draft) return;
    if (savedDraftIdRef.current) commands.edit(savedDraftIdRef.current, text, mergeKey);
    else if (text.trim() !== "") savedDraftIdRef.current = commands.create(draft.note.parentId, draft.note, text, mergeKey);
    setDraft({ note: { ...draft.note, text }, savedId: savedDraftIdRef.current });
  };
  const finishDraft: CanvasScreen["finishDraft"] = (text, mergeKey) => {
    const savedId = savedDraftIdRef.current;
    setDraft(undefined);
    if (!draft || !savedId) return;
    if (text.trim() === "") commands.delete({ noteIds: [savedId], mergeKey });
    else select(draft.note.parentId, [savedId]);
  };

  return {
    screenCanvasId,
    notes,
    links,
    commands,
    openIdeas,
    openWraps,
    selection,
    select,
    draft,
    startNote,
    startDatabase,
    saveDraft,
    finishDraft,
    editedNote,
    editNote,
    labelledLinkId,
    labelLink,
    listedNames,
    listNames: setListedNames,
    copy,
    cut: (ids) => {
      const content = copy(ids);
      commands.delete({ noteIds: ids });
      return content;
    },
    paste: (canvasId, text, at) => {
      const markdown = withUnixLineEnds(text);
      if (markdown.trim() === "") return;
      const isCopiedHere = markdown === lastClippingInThisTab?.markdown;
      const pastedIds = isCopiedHere
        ? commands.paste(canvasId, lastClippingInThisTab!, at)
        : [commands.create(canvasId, at, withShortNoteLinks(markdown.trim(), ""))];
      select(canvasId, pastedIds);
    },
    goTo,
    enter,
    viewByCanvas: viewByCanvasRef.current,
  };
}
