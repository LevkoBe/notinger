import type { MarkdownComponents } from "@levkobe/c7one-dev";
import { NoteFormula } from "./formulas/formulas";
import { linkingComponents } from "./ideaLinks/ideaLinks";

export const noteComponents: Partial<MarkdownComponents> = { ...linkingComponents, formula: NoteFormula };
