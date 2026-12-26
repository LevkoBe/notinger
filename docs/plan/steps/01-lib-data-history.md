# Step 01 — Undo, grouped changes, backup

**Repo:** `c7one-dev` · **Stage:** v1 · **Depends on:** nothing · **Lab id:** `records` (extended)

## Goal

Undo and redo for everything an app keeps in `data`, several writes as one step, and a backup that can be restored.

## Read first

- `02-library.md` §1.
- `src/capabilities/data/`: `DataStore.ts`, `rows.ts` (`applyChange`), `createData.tsx`, `sources/Source.ts`.
- `src/capabilities/drawing/DrawingHistory.ts`, for how the library already models history.

## Decisions made

- History lives in `DataStore`. It can't be built outside, because `insert` always assigns a new id, and a deleted row has to return under its old one.
- Undo writes ordinary changes, so the source and other tabs need nothing new.
- History covers this tab's changes since it was opened. It isn't stored.
- Writes to `appendOnly` tables aren't recorded: they can't be taken back.

## Contract (seam: show the owner first)

```ts
const { useHistory, useBackup } = createData(schema);

const { inOneStep, undo, redo, canUndo, canRedo } = useHistory();
inOneStep(() => { notes.insert(…); notes.update(…); });
inOneStep(() => notes.update(id, { text }), { mergeKey: sessionId });

const { readBackup, restoreBackup } = useBackup();
readBackup(): Backup
restoreBackup(backup: unknown): boolean

type Backup = Record<string, StoredTable>;
```

## Behaviour

1. A write outside `inOneStep` is a step of its own. A nested `inOneStep` joins the outer one.
2. The changes of a step go to the source in **one** `write` call. Today `DataStore.apply` sends each change alone.
3. A step remembers, for each change, the change that reverses it:
   - insert ↔ remove, with the same id;
   - update ↔ update with the previous values. A field that was empty becomes empty again.
4. Undo applies the reversed changes last to first.
5. A step with the same `mergeKey` as the **latest** step joins it. After an undo, or any other step in between, it starts a new one.
6. A new step clears redo.
7. If the source refuses a step, all of it rolls back and it leaves the history.
8. If another tab removed a row that undo wants to change, that change does nothing and the rest still applies.
9. If the function given to `inOneStep` throws, nothing from it is kept, and the error passes on.
10. `restoreBackup` replaces every table, keeps the ids, migrates tables from an older version, and is one undo step. It returns `false` and changes nothing when the value isn't a backup of this schema. `Source` already migrates in a private method: share it, don't copy it.

## Files

- `src/capabilities/data/history.ts`: the steps, as plain functions or a class without React.
- `DataStore.ts`, `createData.tsx`, `types.ts` and the door.

## Tests (unit)

- Insert, update and remove: undo, then redo, for each. The id is unchanged.
- A step with one insert and two updates is undone at once, and reached the source in one `write`.
- Three writes with one `mergeKey` are one step. A write with another key in between makes three.
- Undo, then a new write: redo is no longer possible.
- A refused step rolls back completely.
- A throwing step leaves no trace.
- Backup → change everything → restore gives the original rows with their ids; undo gives the changed ones back.
- A backup from an older table version is migrated. A random JSON object is refused.

## Lab page

Add undo, redo, "add three in one step", export and import to the `records` page.

## Out of scope

Shortcuts (03).
