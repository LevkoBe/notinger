import type { View } from "../../data/data";
import { useI18n } from "../../i18n/i18n";

export function useViewName(): (view: View) => string {
  const { t } = useI18n();
  return ({ name, kind = "table" }) => name || t(`view.${kind}`);
}
