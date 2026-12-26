# Step briefs

Each brief is one focused implementation session. To start one in a fresh session:

> Implement `notinger/docs/plan/steps/NN-<name>.md`.

## Order

| #  | Brief | Repo | Stage | Depends on |
| -- | --- | --- | --- | --- |
| 01 | [Undo, grouped changes, backup](01-lib-data-history.md) | lib | v1 | — |
| 02 | [IndexedDB source](02-lib-indexeddb-source.md) | lib | v1 | — |
| 03 | [Working shortcuts](03-lib-shortcuts.md) | lib | v1 | — |
| 04 | [Whiteboard](04-lib-whiteboard.md) | lib | v1 | 03 |
| 05 | [App scaffold and backup](05-app-scaffold.md) | app | v1 | 01, 02 |
| 06 | [Notes, links, ideas](06-app-canvas.md) | app | v1 | 03–05 |
| 07 | [Find](07-find.md) | lib + app | v1 | 06 |
| 08 | [Wraps in Markdown](08-lib-wraps.md) | lib | v2 | — |
| 09 | [Markdown editor and document](09-lib-markdown-editor.md) | lib | v2 | 03, 08 |
| 10 | [Documents in the app](10-app-documents.md) | app | v2 | 07, 09 |

Steps 01, 02, 03 and 08 don't depend on each other and can run in any order.

## Rules for every step

- **Source of truth:** the plan docs in the folder above. Their "Answered questions" are settled.
- **Library steps** follow `c7one-dev/AGENTS.md` in full: no comments (except JSDoc on base classes), rooms and doors, the four component API cases, i18n keys in every locale, no hand-written engines, no heavy dependencies.
- **Seams first.** The owner writes `types.ts`, state files and doors by hand. A library step starts by showing its contract to the owner and waits for approval. The brief's contract is the starting proposal.
- **Library "done" means**, in `c7one-dev`:
  - `npx tsc --noEmit`, `npm run check:boundaries`, `npm run test:unit`, `npm run test:browser` and `npm run build` pass;
  - the lab page exists in `c7one-lab/src/tests/<id>/index.tsx`, is registered in `src/test-registry.ts`, `npm run build` passes there, and the page has been looked at in a few themes;
  - the README, `docs/architecture.md` and `docs/course/codiagram.md` are updated.
- **A new dependency** is a regular dependency and `external` in `tsup.config.ts`. A new subpath goes in `src/entries/`, the tsup `entry` map and `package.json` `exports`.
- **App "done" means**, in `notinger`: `npx tsc --noEmit`, `npm run test` and `npm run build` pass, and the step's flows have been clicked through in the running app. Stop the dev server afterwards.
- **Run `/simplify`** on the diff before calling a step done.
- **A library gap found during an app step** is fixed in the library, never worked around in the app. A gap bigger than a small fix becomes a new brief.
