# What's next

The only list of future work: issues, iterations, ideas. `lib` marks work that belongs in c7one.

## Inbox

Raw thoughts, unsorted.

- [ ] copy-paste doesn't make a table in Google Sheets. Can we fix that?
- [ ] auto-colored tags with `#` hash
- [ ] auto-highlighted history (as in VSCode)
- [ ] plugins (\*)
- [ ] hotkey ideas:
  - [ ]
- [ ] some notes are opened weird, and there is "Enter" button. Why different look?

## Issues

- [ ] The notes have only one copy. The app reminds you to export after a week, but it still depends on you → automatic backup.
- [ ] "Open every level" on a very large notebook (from about 5,000 notes) can keep the app from starting. [The way out](limits.md#locked-out).
- [ ] The same note edited in two tabs: the last save wins, without a warning.
- [ ] No trash: a deletion is final once the page is closed.
- [ ] The app asks the browser to keep the notes, but doesn't show whether it agreed.
- [ ] Find freezes for a moment, from about 2,000 notes.
- [ ] Escape saves a note's text, but throws away a summary you just typed.
- [ ] Two wraps with the same id, for example in text pasted onto the canvas, open and close together. Flash cards need this fixed.
- [ ] Images are only web addresses: they disappear when the site removes them.
- [ ] Code blocks have no colours. `lib` has `HighlightedCode`; it only needs connecting.
- [ ] In Ukrainian, the names of themes, shapes and settings stay in English. `lib`
- [ ] Settings show two _Export_ buttons, and the one for notes is at the bottom.
- [ ] In a dialog, a second Escape is ignored while a select's list is still closing. `lib`

## Iteration 1: Databases and formulas

**First, for safety.** This is the first change to how notes are stored.

- [x] Show "last export: 12 days ago" when it's been long: a button beside the settings that exports.
- [x] Test that notes stored and exported today (version 1) still open after every change to the tables.
- [x] Raise the tables' `version` with the first change to them. Old notes needed no `migrate`.

**Databases.** A third kind of thing on a canvas, next to note and idea: rows with columns you define yourself.

- [x] Create one, name it, add columns: text, number, yes/no, choice, date.
- [x] A column that refers to another database.
- [x] More types: date and time, tags, duration.
- [ ] Later: repeat (once there is a calendar), colour and icon. `EditableTable` edits them already; each is a few lines.
- [x] Shown as a table on the canvas; opened full-screen like a document.
- [x] A second view: a board, grouped by a choice column (`lib`: `Board`).
- [x] Sort and filter, remembered in named views.
- [x] Find searches the rows too. Inside a database, it filters them.
- [x] Move rows, in one order for all views.
- [x] Rename a database while it's open.
- [ ] Later: calendar and charts (`lib`: `Agenda`, `charts`).

**Formulas.** Small definitions inside a note that calculate or show something:

```md
[[rate = 41.5]] defines a value
In hryvnias: [[price * rate]] shows a result
Spent so far: [[sum(Expenses.amount)]] reads a database
```

- [ ] One source of truth: define a value once, use it in many notes.
- [ ] Calculations over a database's rows and columns.
- [ ] A formula inside a sentence, or as a block of its own for longer ones.
- [ ] In Interact you see the result, and hovering shows the formula. In Edit you see the formula.
- [ ] Suggestions for names while typing `[[`.
- [ ] Later: interactive pieces, such as a slider that changes a result.

How they behave:

- **Nothing is stored except the formula.** Results are calculated again each time, so they can't be out of date.
- **A name is looked up from the inside out:** this note, its canvas, then each canvas above. A definition on the first canvas works everywhere.
- **A mistake or a circle** (`a` needs `b`, `b` needs `a`) shows an error in its place and breaks nothing else.
- **Formulas can't run code.** The calculation comes from an existing package, never from `eval`, because an imported file could contain anything.

To decide before starting:

1. **Which package calculates?** _Recommended:_ compare two or three small expression packages by size, licence and safety. `mathjs` is the first candidate.
2. **Where does a slider keep its value?** _Recommended:_ in the formula's own text, `[[a = 3]]`, so moving it is an ordinary edit with undo. But Interact never changes the text today, so this would be the one exception.
3. **What if a column is renamed?** _Recommended:_ the app rewrites the formulas that use it, in the same undo step.

## Iteration 2: Daily comfort and safety

- [ ] **`/` menu** at the start of a line: heading, list, table, wrap, database, formula… `lib`
- [ ] **Collapsible sections**, as with Notion's `>`. _Recommended:_ a toggle is a wrap around several paragraphs, so `/toggle` inserts one. Two ways to collapse would be one too many, and `>` already means a quote in markdown.
- [ ] **Copy link** in every menu: note, idea, wrap, database. Links to notes and ideas already work; those to wraps don't.
- [ ] **Links to here:** in a document, a list of the notes that point to it.
- [ ] Coloured code; Escape in a summary; the two _Export_ buttons (see Issues).
- [ ] Limit how many ideas "open every level" opens at once.
- [ ] Trash.
- [ ] Warn when a note changes in another tab while you edit it.
- [ ] Automatic backup into a folder you choose once.
- [ ] Faster Find: wait for a pause in typing, show the first 100 matches.

## Iteration 3: Agents (activation)

Notes that do something. **Select** something, **choose an agent**, **get a result**:

| Result   | What happens                                   |
| -------- | ---------------------------------------------- |
| Reply    | You read it, and keep it as a note if you like |
| New note | Appears next to the selection, linked to it    |
| Wraps    | The text gets summaries, and no word changes   |

An agent is anything that takes a selection, not only AI. Whatever it does is one undo step.

**3a. Without a key**

- [ ] **Copy with a prompt:** "wrap this", "explain", "quiz me". Paste it into any AI chat.
- [ ] **Paste the result:** accepted as wraps only if the text without them is exactly the original.
- [ ] Export the selection as an `.md` file, with all details or with summaries only.

**3b. Built-in AI**

- [ ] Wrap this for me, explain, ask a question, suggest a summary.
- [ ] Your own key, kept on this computer. Gemini first. Before the first use, the app says that the selected text goes to that company.
- [ ] `lib`: one connection for all apps, with one job: prompt in, text out. The prompts stay in the app. DigraVinci's `GeminiService` is the starting point, but it mixes both and puts the key into the address.

**3c. Checking an agent's work**

- [ ] A list of what it changed, each with _keep_ or _undo_. `lib`, from c7one's "check out new changes".

## Iteration 4: Verification

The first agent that isn't about AI. Every wrap already is a flash card: the summary in front, the detail behind.

- [ ] Review a selection, a document or an idea, with everything inside.
- [ ] Cards return when you're about to forget them (`ts-fsrs`).
- [ ] Turned around: read the detail, name the thing.
- [ ] A random card. From c7one's dice.
- [ ] First: every wrap needs an id of its own (see Issues).

## Iteration 5: Visualization

- [ ] Images stored with the notes. The backup file has to change for this.
- [ ] Sketches on the canvas (`lib`: `DrawingPad`).
- [ ] Diagrams written in DigraVinci's `.dg`. From c7one's `DiagramPanelPortal`.
- [ ] Automatic layout, mind maps. From c7one's canvas list.

## Maybe later

- [ ] The final name. One suggestion: _Foldnote_. The database keeps the name `notinger` either way.
- [ ] The [guide](guide.md) inside the app, in both languages, and a short tour. `lib`: tour
- [ ] Shortcuts you can change. `lib`
- [ ] A command line that finds and runs any command. `lib`, from c7one's console
- [ ] Large first-level ideas as separate notebooks, loaded when opened. Useful from about 2,000 notes.
- [ ] A tag that shows more about its contents, such as how much you've reviewed.

## Decided against

Sync between devices, working on notes together, plugins by others, publishing pages, the same note in two places, editing and interacting at the same time.

---

Items "from c7one" are copied from [its ideation](../../c7one-dev/docs/ideation.md) and stay there too, because other apps need them. Its wishes for finding with regex and for undoing any action are already done here.
