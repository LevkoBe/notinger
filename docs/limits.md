# Limits and risks

What can go wrong, at what size, and what to do about it. Measured on 2026-12-27, on the owner's computer, with generated notes.

**In short:** size won't lose your notes. Having only one copy can, so turn on the Google Drive backup. Speed is fine up to about 2,000 notes, with one exception: "open every level" on a very large notebook can lock you out of the app.

## Needs your attention

| | Risk | Do now | Fix in the app |
| --- | --- | --- | --- |
| 1 | **The notes have one copy, in one browser.** Clearing site data, a lost browser profile, a broken disk or a new computer deletes them. Without Drive, a button reminds you after a week without an export. | Turn on the Google Drive backup in *Storage and backup*. Or export every week you write. | Done. What's left: after an hour Google wants a click to continue. |
| 2 | **"Open every level" can lock you out.** It opens every idea at once, and the app remembers that. From about 5,000 notes the app then fails to start. The notes are safe. | Below 1,000 notes, ignore this. Above, select a few ideas before pressing Ctrl + Shift + `+`. [How to get back in](#locked-out). | Limit how many ideas open at once. |
| 3 | **Two tabs overwrite each other.** If the same note is being edited in two tabs, the last save wins and the other text disappears without a warning. | Edit a note in one tab only. Different notes in different tabs are fine. | Warn when a note changes elsewhere while you edit it. |
| 4 | **Deleting is final once the page is closed.** Undo lives in memory, and there is no trash. A deleted idea takes everything inside with it. | Undo before closing. Later, only a backup helps: import it and move the lost notes out of the new idea. | A trash. |
| 5 | **The browser may be allowed to clear the notes** when the disk is nearly full. The app asks it not to, and *Storage and backup* shows the answer. | Check once in *Storage and backup*, under "Storage in this browser". If the browser didn't promise, risk 1 is more important. | Done. |

The fixes are planned in [ideation.md](ideation.md): the reminder for 1 in iteration 1, the others in iteration 2.

## When it gets slow

Each note had about 1,000 characters and one wrap. Ideas count as notes. Times are for one run, so read them as sizes, not as exact values.

| Notes in total | Start | Moving the canvas | Find, longest freeze |
| --- | --- | --- | --- |
| 200 | under 2 s | smooth | none |
| 2,000 | 0.3 s | smooth | 0.3 s |
| 10,000 | about 1 s | almost smooth | 1.4 s |

Typing stayed smooth at 200 and at 10,000 notes. The first row includes starting the browser.

| Notes in total | Open every level |
| --- | --- |
| 500 | 1 s |
| 1,000 | 3 s |
| 2,500 | 11 s, and 7 s at every start afterwards |
| 10,000 | no answer in 28 s, or a crash |

**One canvas** has its own limit, because every card on it counts:

| Notes directly on one canvas | Start |
| --- | --- |
| 300 | 0.4 s |
| 1,000 | 1.8 s |
| 3,000 | 5 s, typing slightly uneven |

**One document:**

| Length | Open and type | Open every wrap |
| --- | --- | --- |
| 100,000 characters (about 100 wraps) | smooth | 0.1 s |
| 1,000,000 characters (about 950 wraps) | almost smooth | 12 s |

So these are the places to work on, in the order you'll meet them:

1. **Open every level**, from about 1,000 notes. Every opened idea draws a whole canvas.
2. **Find**, from about 2,000 notes. It searches every note on every key and draws every result. Showing the first 100 results and waiting for a pause in typing should be enough.
3. **A crowded canvas**, from about 1,000 notes on one level. Wrapping them into ideas solves it without code, and is what the app is for.

Beyond 10,000 notes nothing was measured. All notes are kept in memory (about 130 MB at 10,000), so that is the next limit.

## Don't worry about

- **Running out of space.** 10,000 notes take about 6 MB. The browser offered 11 GB in the test.
- **Closing the tab while typing.** The text is saved on the way out. Tested in the real app.
- **A save that fails.** The app shows a message and takes the change back, so what you see is what is stored.
- **The backup itself.** 10,000 notes were exported (12.5 MB, 1 s) and an import adds them back in 0.3 s. Texts, places and lines stay the same, and every note gets a new id.
- **Another program on port 7412.** The app refuses to start instead of opening empty.
- **Formulas in a file from someone else.** They can only calculate. 975,000 random hostile formulas gave nothing but numbers, texts and yes or no.
- **Many formulas.** 200 of them, using each other and a database of 1,000 rows, among 2,000 notes: opening, moving and typing took as long as without them.
- **An import.** It adds an idea and changes none of your notes. One undo takes it back until the page is closed.

## Small known gaps

- The backup holds notes, links and databases. Settings and what is open or closed aren't in it.
- Without a sign-in, nothing reaches Drive: changes made after the first hour wait for a click on *Continue the backup*.
- Closing the tab before the two minutes are over can stop the last save to Drive. The app remembers it and saves the next time.
- The Drive backup was tested against an imitation of Google, not yet with a real account.
- The reminder knows that a file was offered for download, not that you kept it.
- Images aren't stored. A markdown image is only an address, so it disappears when the site removes it.
- A database draws all its rows. With 1,000 it opens in about a second and saves a cell in 0.1 s. More wasn't measured.
- A board draws all its cards. With 200, it opens in 0.2 s and dragging is smooth. With 1,000, it opens in 0.6 s, but picking up and dropping a card take about 0.3 s, and dragging stutters for moments of up to 0.3 s. A filter helps.
- Copying a database or a named value within one scope gives two things with one name. Their formulas say so until you rename one.
- Older notes that already contain `[[…]]` show a result or a mistake there.
- A formula that starts in the middle of a paragraph breaks if one of its next lines begins with `+` or `-`: markdown reads that as a list. Give it a paragraph of its own.
- A text inside a formula needs straight quotes, `"few"`. Some phone keyboards type curly ones, which show a mistake.
- Find searches the formula, not its result.
- Closing the tab at the very moment of a huge change (several MB, such as a large import) isn't protected as typing is.
- A link to a deleted idea stays in the text, dimmed.

## When you change the app

| Change | Risk | Rule |
| --- | --- | --- |
| The table fields in `src/data/schema.ts` | Existing notes no longer match the code. | Raise the table's `version` and add `migrate`. Export first. `olderNotebooks.test.tsx` checks that notes from version 1 still open; never edit `notebookAtVersion1.ts` to make it pass. |
| The port, or `localhost` | The app opens empty. | See the [README](../README.md#dont-change-the-port). |
| The database name `notinger` in `src/main.tsx` | The app opens empty. | Don't rename it, even when the app gets its final name. |
| The library | A new version may behave differently. | `npm install @levkobe/c7one-dev@latest`, then `npm run test` and `npm run build`. |
| The `appId` `notinger` in `src/main.tsx` | The app no longer finds its Drive folder and starts a new one. | Don't rename it. |
| Going back to older code | Older code refuses a newer backup, but opens newer tables as they are and may misread them. | Keep the export made before the change. |

## What the next iterations add

- **AI agents:** note text leaves the computer for the first time, and an API key has to be kept somewhere. A key in browser storage can be read by any script on the page. An agent can also change many notes at once, so each of its actions must be one undo step.
- **Flash cards:** review dates must be stored. Wraps are identified by an id in the text, and text pasted from outside can bring the same id twice.
- **Images and sketches:** pictures are far larger than text. The space and memory numbers above stop being valid, and so does keeping everything in one backup file.

## Locked out

If the app no longer starts after "open every level":

1. Close its tab and open <http://localhost:7412/favicon.svg>. It has the same storage, but doesn't start the app.
2. Press F12, open Console, and run `localStorage.removeItem("notinger-open-idea-sizes")`.
3. Open <http://localhost:7412>. Every idea is closed and all notes are there.

Tested with 5,000 notes: the app didn't start within 12 seconds before, and started in 1 second after. **Never use "Clear site data" for this. It deletes the notes.**

## How it was measured

The built app in Chromium through Playwright, with a separate browser profile, never the real notes. Risks 1 and 5 weren't reproduced: they follow from how browsers store data and from the code. The section about the next iterations is a forecast.
