import { Body, Box, EmptyMessage, Menu, Modal, SegmentedControl, type ItemEntry } from "@levkobe/c7one-dev";
import { useFormulaValueText } from "@levkobe/c7one-dev/formulas";
import { Sigma, Table2 } from "lucide-react";
import { useNotebookCommands } from "../../commands/commands";
import { useRow, useRows } from "../../data/data";
import { nameSharings, type NameSharing } from "../../data/schema";
import { breadcrumbOf, sharingOfFirstCanvas, type PlacedName } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import { useNoteTitle } from "../useNoteTitle";
import { useNotebookNames } from "./NotebookNamesContext";

interface NamesDialogProps {
  canvasId: string | undefined;
  onEnter: (noteId: string) => void;
  onClose: () => void;
}

const asAround = "asAround";

function SharingSetting({ canvasId }: Pick<NamesDialogProps, "canvasId">) {
  const { t } = useI18n();
  const commands = useNotebookCommands();
  const notebook = useRows("notebook");
  const sharingOfIdea = useRow("notes", canvasId)?.names;
  const sharing = canvasId === undefined ? sharingOfFirstCanvas({ notebook }) : (sharingOfIdea ?? asAround);
  const offeredSharings = canvasId === undefined ? nameSharings : ([asAround, ...nameSharings] as const);
  return (
    <Box width="fill" className="gap-2">
      <SegmentedControl
        aria-label={t("names.sharing")}
        items={offeredSharings.map((value) => ({ value, label: t(`names.${value}`) }))}
        value={sharing}
        onSelect={(value) => commands.shareNames(canvasId, value === asAround ? undefined : (value as NameSharing))}
      />
      <Body muted>{t(`names.${sharing}.explanation`)}</Body>
    </Box>
  );
}

function useNameEntries({ canvasId, onEnter, onClose }: NamesDialogProps): ItemEntry[] {
  const { t, tn, locale } = useI18n();
  const noteTitle = useNoteTitle();
  const valueText = useFormulaValueText();
  const notes = useRows("notes");
  const records = useRows("records");
  const { formulaScope, placedNames } = useNotebookNames().namesOn(canvasId);
  const placeTextOf = ({ note }: PlacedName) => [t("canvas.first"), ...breadcrumbOf(notes, note.parentId).map(noteTitle)].join(" › ");
  const definitionEntryOf = ({ name, definition }: PlacedName, place: string): ItemEntry | null => {
    if (!definition) return null;
    const outcome = formulaScope.resultOf(definition);
    const value = "value" in outcome ? valueText(outcome.value) : t("names.mistake");
    return { label: `${name} = ${value}`, description: place, icon: Sigma };
  };
  const databaseEntryOf = ({ name, note }: PlacedName, place: string): ItemEntry => {
    const rowCount = records.filter(({ databaseId }) => databaseId === note.id).length;
    return { label: name, description: `${tn("database.rowCount", rowCount)} · ${place}`, icon: Table2 };
  };
  return [...placedNames]
    .sort((placedName, otherPlacedName) => placedName.name.localeCompare(otherPlacedName.name, locale))
    .map((placedName, index) => {
      const place = placeTextOf(placedName);
      const entry = definitionEntryOf(placedName, place) ?? databaseEntryOf(placedName, place);
      return {
        ...entry,
        value: String(index),
        onSelect: () => {
          onClose();
          onEnter(placedName.note.id);
        },
      };
    });
}

function OriginOfNames({ canvasId }: Pick<NamesDialogProps, "canvasId">) {
  const { t } = useI18n();
  const noteTitle = useNoteTitle();
  const { scopeId } = useNotebookNames().namesOn(canvasId);
  const sharingIdea = useRow("notes", scopeId);
  if (scopeId === canvasId) return null;
  return <Body muted>{t("names.sharedBy", { name: sharingIdea ? noteTitle(sharingIdea) : t("canvas.first") })}</Body>;
}

export function NamesDialog(props: NamesDialogProps) {
  const { canvasId, onClose } = props;
  const { t } = useI18n();
  const noteTitle = useNoteTitle();
  const idea = useRow("notes", canvasId);
  const entries = useNameEntries(props);
  return (
    <Modal
      open
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t("names.title", { name: idea ? noteTitle(idea) : t("canvas.first") })}
    >
      <Box width="fill" className="gap-4">
        <SharingSetting canvasId={canvasId} />
        <OriginOfNames canvasId={canvasId} />
        {entries.length > 0 ? (
          <Menu items={entries} framed={false} width="fill" height="100-" />
        ) : (
          <EmptyMessage message={t("names.empty")} />
        )}
      </Box>
    </Modal>
  );
}
