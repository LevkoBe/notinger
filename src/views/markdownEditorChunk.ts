import { lazy } from "react";

export const loadMarkdownEditor = () => import("@levkobe/c7one-dev/markdown-editor");

export const LazyMarkdownEditor = lazy(async () => ({ default: (await loadMarkdownEditor()).MarkdownEditor }));
export const LazyMarkdownDocument = lazy(async () => ({ default: (await loadMarkdownEditor()).MarkdownDocument }));
