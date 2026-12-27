import { rememberedPerObject, wrapRangesOf } from "@levkobe/c7one-dev";
import type { Note } from "../data/data";

export const wrapIdsOf = rememberedPerObject(({ text }: Note): readonly string[] => wrapRangesOf(text).map(({ id }) => id));
