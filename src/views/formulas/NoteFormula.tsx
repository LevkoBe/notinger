import { createContext, memo, useContext, useMemo } from "react";
import type { FormulaProps } from "@levkobe/c7one-dev";
import { FormulaResult, readFormula, type FormulaOutcome, type FormulaResultProps } from "@levkobe/c7one-dev/formulas";
import { useRow, type Note } from "../../data/data";
import { useI18n } from "../../i18n/i18n";
import { useNoteTitle } from "../useNoteTitle";
import { useNotebookNames } from "./NotebookNamesContext";

export const CanvasOfNoteContext = createContext<string | undefined>(undefined);

function looksTheSame(props: FormulaResultProps, nextProps: FormulaResultProps): boolean {
  return (
    props.formula === nextProps.formula &&
    props.problemText === nextProps.problemText &&
    JSON.stringify(props.outcome) === JSON.stringify(nextProps.outcome)
  );
}

const SteadyFormulaResult = memo(FormulaResult, looksTheSame);

function usedNameMissingIn(outcome: FormulaOutcome): string | undefined {
  return "problem" in outcome && outcome.problem.kind === "unknownName" ? outcome.problem.name : undefined;
}

function useTextOfOtherPlace() {
  const { t } = useI18n();
  const noteTitle = useNoteTitle();
  return (usedName: string, { parentId }: Note, idea: Note | undefined) => {
    const [name] = usedName.split(".");
    return parentId && idea ? t("names.inOtherIdea", { name, idea: noteTitle(idea) }) : t("names.onFirstCanvas", { name });
  };
}

export function NoteFormula({ formula }: FormulaProps) {
  const canvasId = useContext(CanvasOfNoteContext);
  const names = useNotebookNames();
  const textOfOtherPlace = useTextOfOtherPlace();
  const readableFormula = useMemo(() => readFormula(formula), [formula]);
  const outcome = names.namesOn(canvasId).formulaScope.resultOf(readableFormula);
  const missingName = usedNameMissingIn(outcome);
  const otherNote = missingName === undefined ? undefined : names.noteInOtherScopeNaming(missingName, canvasId);
  const otherIdea = useRow("notes", otherNote?.parentId);
  const problemText = missingName && otherNote ? textOfOtherPlace(missingName, otherNote, otherIdea) : undefined;
  return <SteadyFormulaResult formula={readableFormula} outcome={outcome} problemText={problemText} />;
}
