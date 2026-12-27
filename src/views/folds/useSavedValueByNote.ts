import { copyWithOnlyKeys, useLocalStorageState } from "@levkobe/c7one-dev";
import type { Note } from "../../data/data";

type ValueByNote<Value> = Readonly<Record<string, Value>>;

export function useSavedValueByNote<Value>(storageKey: string, notes: readonly Note[]) {
  return useLocalStorageState<ValueByNote<Value>>(storageKey, (saved) =>
    copyWithOnlyKeys(saved ?? {}, notes.map(({ id }) => id)),
  );
}
