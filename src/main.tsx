import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { C7OneProvider, ToastProvider } from "@levkobe/c7one-dev";
import { IndexedDbSource } from "@levkobe/c7one-dev/data";
import "./index.css";
import { App } from "./App";
import { DataProvider } from "./data/data";
import { translators } from "./i18n/i18n";
import { loadMarkdownEditor } from "./views/views";

function askBrowserToKeepNotes() {
  navigator.storage.persist().catch(() => undefined);
}

function loadEditorAheadOfNeed() {
  const loadQuietly = () => void loadMarkdownEditor().catch(() => undefined);
  if ("requestIdleCallback" in window) requestIdleCallback(loadQuietly);
  else setTimeout(loadQuietly, 1000);
}

askBrowserToKeepNotes();
loadEditorAheadOfNeed();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <C7OneProvider defaultLocale="en" translators={translators} storageKey="notinger-settings">
      <ToastProvider>
        <DataProvider source={new IndexedDbSource("notinger")}>
          <App />
        </DataProvider>
      </ToastProvider>
    </C7OneProvider>
  </StrictMode>,
);
