import { useEffect, useRef, useState } from "react";
import { onPageHidden, useStableCallback, useTimeout } from "@levkobe/c7one-dev";

interface EditingSessionOptions {
  storedText: string;
  save: (text: string, mergeKey: string) => void;
}

const pauseBeforeSavingMs = 500;

export function useEditingSession({ storedText, save }: EditingSessionOptions) {
  const [unsavedText, setUnsavedText] = useState<string>();
  const unsavedTextRef = useRef<string>(undefined);
  const mergeKeyRef = useRef<string>(undefined);
  const savingPause = useTimeout();

  const holdUnsaved = (text: string | undefined) => {
    savingPause.cancel();
    unsavedTextRef.current = text;
    setUnsavedText(text);
  };
  const saveNow = useStableCallback(() => {
    const text = unsavedTextRef.current;
    if (text === undefined) return;
    holdUnsaved(undefined);
    mergeKeyRef.current ??= crypto.randomUUID();
    if (text !== storedText) save(text, mergeKeyRef.current);
  });
  const changeText = (text: string) => {
    holdUnsaved(text);
    savingPause.start(saveNow, pauseBeforeSavingMs);
  };
  const finish = (): string | undefined => {
    saveNow();
    const mergeKey = mergeKeyRef.current;
    mergeKeyRef.current = undefined;
    return mergeKey;
  };

  useEffect(() => {
    const stopWatchingPage = onPageHidden(saveNow);
    return () => {
      stopWatchingPage();
      saveNow();
    };
  }, [saveNow]);

  return { text: unsavedText ?? storedText, changeText, saveNow, finish };
}
