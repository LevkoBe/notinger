# Step 05 — App scaffold and backup

**Repo:** `notinger` · **Stage:** v1 · **Depends on:** 01, 02

## Goal

A running, empty Notinger with its data, languages, settings and backup in place.

## Read first

- `03-app.md` §1–3, §5 and §7.
- `reward-system/`: `package.json`, `vite.config.ts`, `src/main.tsx`, `src/i18n/`, as the example of a c7one app.
- `c7one-lab/`, for how a `file:` link to the library is set up.

## Do

1. **Project:** Vite, React 19, TypeScript, Tailwind v4, motion, vitest. `"@levkobe/c7one-dev": "file:../c7one-dev"`. Its own git repo; ask the owner before creating anything on GitHub. No deploy workflow.
2. **Port:** one fixed, uncommon port for both `dev` and `preview`, with `strictPort: true`.
3. **Data:** the `notes` and `links` tables from `03-app.md` §3 (not `reviews`), `createData`, and `IndexedDbSource("notinger")`.
4. **Persistent storage:** call `navigator.storage.persist()` once on start. If the browser refuses, continue silently.
5. **Languages:** `createI18n({ en, uk })`.
6. **The bar:** breadcrumb on the left; undo, redo and settings on the right.
7. **Backup** in the settings:
   - Export uses `readBackup` and `downloadJson`, with the date in the file name.
   - Import uses `restoreBackup`, after a confirmation that says how many notes it replaces. A wrong file shows an error and changes nothing.
8. **When saving fails** (status `error`), show a toast that says so and suggests an export.
9. **README:** how to run it, and why the port must not change.

## Tests

The backup of one database restores into an empty one, with ids, parents and links intact.

## Done when

Rows added by hand survive a reload and a restart of the dev server, and a second start on a taken port fails instead of choosing another.

## Out of scope

The canvas (06).
