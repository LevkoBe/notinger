import { createI18n } from "@levkobe/c7one-dev";
import { en } from "./en";
import { uk } from "./uk";

export const appLocales = ["en", "uk"] as const;

export const { translators, useI18n } = createI18n({ en, uk, de: en });
