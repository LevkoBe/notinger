# Design

How Notinger works inside, and why. For use, see the [guide](guide.md); for what comes next, [ideation](ideation.md).

## Words

| Word | Meaning |
| --- | --- |
| Note | A piece of markdown on a canvas |
| Document | A note opened full-screen. Not a separate kind of thing |
| Idea | A canvas behind a summary |
| Wrap | Text behind a summary. Also the action that makes a wrap or an idea |
| Link | A line between two notes or ideas, with an optional label |
| Peek | An idea opened in place |
| Formula | `[[…]]` in a note: gives a value a name, or shows a result |
| Scope | One set of names that formulas can use |

## Decisions

| Decision | Why |
| --- | --- |
| Collapse, group and "turn into an idea" are one operation, **wrap** | One thing to learn, at every size |
| Three kinds of thing: note, idea and database | Opening a note as a document converts nothing |
| A document is in **Edit or Interact**, never both | A click means one thing in each. The text can't change by accident while you read |
| Wraps are written into the text | They survive editing, copying and export. Positions stored beside the text would break on every edit |
| What is open or closed isn't content | It's remembered per browser. Undo and backup ignore it |
| When a wrap becomes an idea, the text **moves** and leaves a link | There's only ever one version |
| Names live in **scopes you set per idea** | A project keeps its own names, and one setting makes them all global |
| A formula takes some rows only **through a view** | The filter is written once, where you can see it. No `sumIf` |
| A click only **selects** a card | Opening is a choice: a button or a key. The same for every kind of card |
| No titles | The first line is the name |
| Your browser and your Drive only | No server of ours. The backup is optional and goes to the user's own Drive, in one folder. No sync: two copies that change at once need merging, which is far more than a backup |
| All UI is in c7one | When something looks wrong, the fix goes into the library, and every app gets it |

## Data

Six tables, in [schema.ts](../src/data/schema.ts), stored in the browser's IndexedDB:

- **notes:** `kind` (note, idea or database), `text`, `parentId`, `x`, `y`, `width`. `names` (shared or separate) is an idea's setting for formulas; none means as around it. An idea's `text` is its summary, and its contents are the notes whose `parentId` it is. A database's `text` is its name. Without a parent, a note is on the first canvas.
- **links:** `fromId`, `toId`, `label`.
- **columns:** `databaseId`, `name`, `kind`, `choices`, `referencedDatabaseId`, `position`, `width` (in pixels; none means automatic).
- **records:** `databaseId`, `valueByColumnId`, `position`. The rows of a database. They have no `position` until the first move, which numbers them all. After that, a moved row gets a number between its neighbours, so no other row changes.
- **views:** `databaseId`, `name`, `kind` (table or board; none means table), `groupColumnId` (what a board is grouped by), `arrangement` (the sort and the filters), `position`. A database without any shows one unnamed view. It is stored with its first change, so older notebooks needed no conversion.
- **notebook:** at most one row, with the first canvas's `names`. Without it, they are separate.

Values are kept by the column's id, so renaming a column touches no row. Changing a column's type changes no value either: one that doesn't fit is shown as empty.

A board stores nothing of its own: a card's column is the row's choice, and its place is the row's `position`. Deleting the column a board is grouped by leaves its id in the view, so undo brings the board back.

A cell of a reference column keeps only the other row's id, and the name is looked up when shown. So renaming a row touches no other row, and deleting one leaves ids that show as empty until undo brings the row back. A column can't become a reference or stop being one, because its values would then be ids shown as text.

A database is a row of `notes`, so moving, linking, wrapping and the breadcrumb work without knowing about databases.

`x` and `y` count from the parent canvas, so moving an idea touches none of its contents.

A wrap in the text looks like this:

```md
A :wrap[tree with at most two children]{#k3 summary="binary tree"} is …

:::wrap{#k7 summary="Why AVL trees stay balanced"}
Paragraphs, lists, other wraps.
:::
```

The id lets the app remember what is open, even when the text around it changes.

## How it works

- **Wrapping a group** adds an idea, makes it the parent of the selected notes, and shifts their positions so that the arrangement stays. Unwrapping does the reverse.
- **Links are never rewritten.** A link always joins the two original notes. On each canvas, an end is drawn at whatever contains it there. Links between the same two things become one line with a count. That's why wrapping can't break a link. The exception: a link drawn to the idea itself is deleted when you unwrap it.
- **Formulas** are only text. Results are calculated again after each change and never stored, so they can't be out of date. A formula can't run code: the library allows its own functions only, and every name must be known before anything is calculated.
- **The scope of a name:** an idea with a setting starts a scope. One without joins the scope around it if that is shared, and otherwise has its own. Nothing is read from another scope.
- **Renaming** a database, column or view rewrites the formulas of its scope in the same step. It leaves them alone when the old or the new name belongs to two things, because it couldn't tell which one is meant.
- **Pasting an address** that ends in the id of a note here makes a short link, `#/<id>`, whatever site it came from. So links work both on the web and on `localhost`.
- **One action, one undo.** All writes of a command go into one step. All saves of one editing session share a key and count as one.
- **Pasting and importing** give every note a new id and redirect the links between them, in the text too. An imported idea keeps the file's own setting for names, so they never mix with yours. So a file can be imported twice, and nothing already there is touched.

## Addresses

| Address | Shows |
| --- | --- |
| `#/` | The first canvas |
| `#/<id>` | An idea's canvas, or a note as a document |

Reload, Back and links in the text all work through these.

## Folders

```
src/
  data/       the tables
  derived/    reads: what is on a canvas, visible links, matches, places, names and scopes
  commands/   writes: each method is one undo step
  views/      canvas, document, database, formulas, find, folds, storage
  i18n/       en, uk
seeds/        ready-made notes to import
```

From the library: `data` (tables, undo, backup, storage, `EditableTable`, `RowCard`, `RowDialog`), `formulas` (on `expr-eval-fork`), `dnd` (`Board`), `whiteboard` (on React Flow), `markdown` and its editor (on `marked` and CodeMirror), `useShortcuts`, `FindBar`.

## Working on it

- One iteration step per session. Start by describing the behaviour and, for library work, showing its contract; build after the owner agrees.
- Library work follows `c7one-dev/AGENTS.md`. A gap found in the library is fixed there, never worked around here.
- **Done** means: `npm run test` and `npm run build` pass here, the changed part of the [checklist](guide.md#check-everything) was clicked through, both languages have the new texts, and the guide, this file and the box in [ideation](ideation.md) are up to date.
- Before changing the tables, the port or the database name, read [the risks](limits.md#when-you-change-the-app).

The original plan and the ten step briefs are in git: `git show f9e853f:docs/plan/00-roadmap.md`.
