# What's next

The only list of future work: issues, iterations, ideas. `lib` marks work that belongs in c7one.

## Inbox

Raw thoughts, unsorted.

- [x] copy-paste doesn't make a table in Google Sheets. Can we fix that?
- [ ] auto-colored tags with `#` hash
- [ ] auto-highlighted history (as in VSCode)
- [ ] plugins (\*)
- [ ] hotkey ideas:
  - [x] `Ctrl+Shift+X` - strike-through (as in Notion)
  - [x] override `Ctrl+D` to make a copy. Everywhere (canvas, doc, etc)
- [x] some notes are opened weird, and there is "Enter" button. Why different look?
- [x] the root "Canvas" chip in the header is capped to "C...". Shows the full "Canvas" later when in children. Should show the full name since space available.
- [ ] the app's logo (and maybe name as well) are not very nice. Needs a thoughtful redesign.
- [x] markdown: strike-through (e.g., surrounded by `~` signs)
- [x] can we allow to resize "preview windows" vertically as well as horizontally?
- [x] auto-remove "https://levkobe.github.io/notinger/" prefix from links like "https://levkobe.github.io/notinger/#/9899dfae-0d22-4613-8ada-dfa2269f9b7a"
- [x] sometimes I don't wanna open the preview window and want just to open the idea. Probably need some hotkey for that, like `Ctrl+click`. Or instead simply remove auto-preview when clicking
  - [x] similar concern is when clicking on the preview canvas, it doesn't open, clicking `Enter` doesn't open it either (because focus isn't on the idea, but on the idea's canvas for some reason), clicking `Escape` does move focus to the idea but also closes the preview which is also unnecessarily changing and confusing
- [x] databases
  - [x] arrow navigation inside a table missing
  - [x] column sizes unable to set. At least allow to have min-size option
  - [x] checkbox columns are currently requiring the user to click directly inside the checkbox inside of simply the cell
- [ ] The "Milanote" notetaker app allows to not only edit notes spatially, but also draw. I do need something for the free-style note-taking. So the question begs, how much control we put in users vs in app? Drawing wherever on canvas? Creating "drawing" mini-canvases? Drawing "rogue" lines and curves? Else?

## Issues

- [x] The notes have only one copy → automatic backup into Google Drive.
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
- [x] Settings show two _Export_ buttons, and the one for notes is at the bottom → notes have their own page, _Storage and backup_.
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

- [x] One source of truth: define a value once, use it in many notes.
- [x] Calculations over a database's rows and columns, or only the rows of a view.
- [x] A formula inside a sentence, or in a paragraph of its own for longer ones.
- [x] In Interact you see the result, and hovering shows the formula. In Edit you see the formula.
- [x] Suggestions for names while typing `[[`.
- [x] Names in scopes set per idea, with a list of them.
- [x] Renaming a database, column or view rewrites the formulas that use it.
- [ ] Later: interactive pieces, such as a slider that changes a result. To decide first: its value would live in the formula's text, `[[a = 3]]`, but Interact never changes the text today.
- [ ] Later, if sharing isn't enough: reading a name from another scope by its path, `Money.Expenses.amount`.

How they work is in the [design](design.md#how-it-works).

## Iteration 2: Daily comfort and safety

- [ ] **`/` menu** at the start of a line: heading, list, table, wrap, database, formula… `lib`
- [ ] **Collapsible sections**, as with Notion's `>`. _Recommended:_ a toggle is a wrap around several paragraphs, so `/toggle` inserts one. Two ways to collapse would be one too many, and `>` already means a quote in markdown.
- [ ] **Copy link** in every menu: note, idea, wrap, database. Links to notes and ideas already work; those to wraps don't.
- [ ] **Links to here:** in a document, a list of the notes that point to it.
- [ ] Coloured code; Escape in a summary.
- [ ] Limit how many ideas "open every level" opens at once.
- [ ] Trash.
- [ ] Warn when a note changes in another tab while you edit it.
- [x] Automatic backup into one folder of Google Drive, and a page that shows how full things are.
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
