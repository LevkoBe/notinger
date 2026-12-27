import { useState } from "react";
import { useHashRoute } from "@levkobe/c7one-dev";
import { useRow } from "../../data/data";

export interface FindOpening {
  isFindOpen: boolean;
  onFindOpenChange: (isOpen: boolean) => void;
}

const anyCanvas = "canvas";

export function useFindOpening(): FindOpening {
  const [openId] = useHashRoute();
  const place = useRow("notes", openId)?.kind === "note" ? openId : anyCanvas;
  const [placeWithFind, setPlaceWithFind] = useState<string>();
  const isFindOpen = placeWithFind === place;
  if (placeWithFind !== undefined && !isFindOpen) setPlaceWithFind(undefined);
  return { isFindOpen, onFindOpenChange: (isOpen: boolean) => setPlaceWithFind(isOpen ? place : undefined) };
}
