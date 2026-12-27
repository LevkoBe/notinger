import type { MouseEvent } from "react";

export function isPlainClick({ shiftKey, ctrlKey, metaKey }: MouseEvent): boolean {
  return !shiftKey && !ctrlKey && !metaKey;
}
