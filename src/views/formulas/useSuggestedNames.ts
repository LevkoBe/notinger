import { useMemo } from "react";
import { formulaFunctionNames, useFormulaValueText } from "@levkobe/c7one-dev/formulas";
import type { FormulaName } from "@levkobe/c7one-dev/markdown-editor";
import { useI18n } from "../../i18n/i18n";
import { useNotebookNames } from "./NotebookNamesContext";

export function useSuggestedNames(canvasId: string | undefined): readonly FormulaName[] {
  const { t } = useI18n();
  const valueText = useFormulaValueText();
  const { formulaScope, placedNames, columnNames } = useNotebookNames().namesOn(canvasId);
  return useMemo(() => {
    const definitions = placedNames.flatMap(({ name, definition }): FormulaName[] => {
      if (!definition) return [];
      const outcome = formulaScope.resultOf(definition);
      return [{ name, detail: "value" in outcome ? valueText(outcome.value) : undefined }];
    });
    const columns = columnNames.map(({ name, kind }) => ({ name, detail: t(`column.kind.${kind}`) }));
    const functions = formulaFunctionNames.map((name) => ({ name, detail: t("names.function") }));
    return [...definitions, ...columns, ...functions];
  }, [formulaScope, placedNames, columnNames, t]);
}
