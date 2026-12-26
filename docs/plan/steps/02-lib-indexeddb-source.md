# Step 02 — IndexedDB source

**Repo:** `c7one-dev` · **Stage:** v1 · **Depends on:** nothing · **Lab id:** `records` (extended)

## Goal

A local `Source` for apps with a lot of text. `LocalSource` rewrites a whole table on every change and is limited by `localStorage`; this one writes only the rows that changed.

## Read first

- `src/capabilities/data/sources/`: `Source.ts` and `LocalSource.ts`.
- `src/capabilities/data/sheets/SheetsSource.ts`, a source that overrides `writeChanges`.

## Decisions made

- It uses the browser's own IndexedDB, with no dependency. Check `idb` (small, by a browser engineer) only if the event-based API makes the code hard to read, and ask first.
- `LocalSource` stays, for small apps.

## Contract (seam: show the owner first)

```ts
new IndexedDbSource("notinger")   // the database name
```

## Behaviour

1. Rows are stored one by one, found by table and id. A table's version is stored beside them.
2. `writeChanges` applies its whole list in **one** transaction: all of it is stored, or none.
3. Rows come back in the order they were inserted. IndexedDB sorts by key, and the ids are random, so the order has to be stored.
4. Other tabs hear about a write through a `BroadcastChannel` and re-read the touched tables. A tab doesn't react to its own writes.
5. A refused write (for example, a full disk) rejects, so `DataStore` rolls back and the status becomes `error`.
6. When another tab opens a newer version of the database, this one closes its connection instead of blocking it.

## Files

`src/capabilities/data/sources/IndexedDbSource.ts`, and both doors.

## Tests (browser, since jsdom has no IndexedDB)

- Insert, update and remove, then read with a second source: the rows match, in insertion order.
- A list with one failing change stores none of it.
- Two sources on one database: a write in one reaches the other, and the writer isn't notified.
- A table stored at version 1 is migrated when read at version 2, and stays migrated.
- Updating one row leaves the other stored rows untouched.

## Lab page

A source switch on the `records` page (local or IndexedDB), and a button that adds 2,000 rows.

## Out of scope

Moving data from `LocalSource`. `restoreBackup` (01) does that if it's ever needed.
