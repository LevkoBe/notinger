# Guide

How to use Notinger, and at the end, [how to check that everything works](#check-everything).

To learn by doing, import `seeds/Learn Notinger.json` (the disk icon → *Import a file*) and follow its notes.

## First five minutes

1. Double-click empty space and write something. Press Escape.
2. Write a second note, and drag from a dot on the first one's edge to the second. Now they're linked.
3. Drag over empty space around both, and press Ctrl + −. Type a few words and press Enter. You've made an **idea**.
4. Press the button on the idea to look inside. Close it with the ✕.
5. Double-click empty space, paste a long text, press Escape, then Enter. It opens as a **document**.
6. Press Ctrl + E to edit. Select a sentence, press Ctrl + −, type a summary, press Enter.
7. Press Ctrl + E again. The sentence is now its summary. Click it.

That's the whole app: write, connect, wrap, open.

## Canvas

- **Write:** double-click empty space. Double-click a note to edit it. A note left empty disappears.
- **Move around:** the wheel scrolls, Ctrl + wheel zooms, Space + drag moves the canvas.
- **Select:** click, or drag over empty space. Move with the mouse or the arrow keys. Drag the right edge to change the width.
- **Link:** drag from a dot on a note's edge to another note. Click a line and press Enter to label it.
- **Copy and paste** keeps links and arrangement. Text from elsewhere becomes a note. Ctrl + D makes a copy beside the original.
- **Right-click** shows every command with its keys.

## Ideas

An idea is a group of notes behind a summary. It's a canvas of its own.

- **Wrap:** select notes, Ctrl + −. In the summary, Enter saves and Escape cancels.
- **Look inside:** press the button on it, or select it and press Ctrl + `+`. You can edit in there, and drag the right or the bottom edge to resize it. Several can be open at once.
- **Go in:** double-click it, or select it and press Enter. Enter also works from inside its preview. Escape goes back up; so does the browser's Back button.
- **Escape in a preview** selects the idea and leaves the preview open. The ✕ or Ctrl + − closes it.
- **Change the summary:** right-click → *Edit the summary*. Inside the idea, click its name at the top.
- **Unwrap:** right-click → *Unwrap*. The notes return to this canvas.
- One closed idea by itself is already wrapped, so Ctrl + − leaves it alone. Select a note with it to go one level deeper.
- A line with a number, like `2×`, stands for several links to notes inside.

## Documents

Select a note and press Enter. A document is always in one of two modes, and Ctrl + E switches:

- **Interact** is for reading. A click opens and closes wraps. The text can't change.
- **Edit** is for writing. The toolbar formats the selected text, and its last button explains markdown.

Paste the address of a note or an idea, and it becomes a link with its name. A link to an idea opens it; Back returns to the text.

Escape leads from Edit to Interact, and from there to the canvas. One undo on the canvas takes back a whole editing session.

## Wraps in text

- **Make one** in Edit: select text, Ctrl + −, type the summary, press Enter. Wraps can lie inside wraps.
- **Remove one:** place the cursor in it and press Ctrl + − again.
- **Make it an idea:** in Interact, right-click the wrap → *Turn into an idea*. The text moves to a new idea beside the note and leaves a link.

## Databases

A database is a table with columns you choose.

- **Make one:** right-click empty space → *New database*. Type a name and press Enter.
- **On the canvas** it shows its first five rows. It moves, links, wraps and copies like a note.
- **Open it** with Enter, a double click or the button in its corner. Escape goes back.
- **Rename it:** right-click → *Rename* on the canvas, or click its name at the top while it's open.
- **Fill it:** click a cell and type. Enter saves, Escape cancels, Tab goes to the next cell. The arrow keys move between cells, and Enter opens one. *Add a row* is below the table, and Ctrl + D copies the row you're in.
- **Columns:** `+` adds one: text, number, yes or no, choice, tags, date, date and time, duration or reference. Click a column's name to edit, move or delete it. Drag the edge of its heading to change the width, which is the same in every table view.
- **Choices:** type a new one into a cell to add it to the column.
- **Tags and durations** open in a small dialog. Tags: type one, press Enter, type the next. A duration is a number and a unit. *Save* keeps it, *Clear* empties the cell. Escape closes it, and asks first if you typed something.
- **References** point to a row of another database: an expense to a shop. Choose the database in *Refers to*, then pick a row in the cell, or type a new name to add it there. A row is called by its first text column. Renaming it changes it everywhere. The column's menu opens the other database.
- **Changing a type loses nothing:** values that don't fit look empty, and return when you change the type back. A number becomes a duration in minutes. A reference keeps its type; delete the column to replace it.
- **Copying two databases together** joins the copies to each other. Copying one keeps pointing to the original.
- **Sort and filter** from a column's menu. Sorting works by one column, with empty cells last. A filter asks what fits the column's type: a text or a tag to contain, numbers, dates or durations between two limits, yes or no, or some of the choices. Rows must match every filter. The line below the table says how many are hidden; *Show all* removes the filters.
- **Rows stay put while you work.** An edited or new row keeps its place even if it no longer fits. The sort and filters apply again when you change them, switch to a view arranged differently or open the database again.
- **Move a row** up or down from the `…` at its end. All views share this order, so it can't be changed while the view is sorted. New rows come last.
- **Views** remember a sort and filters under a name, such as *Unpaid*. `+` above the table adds one, and `…` edits, moves or deletes the open one. All views show the same rows. The card on the canvas shows the rows of the first view, always as a table, and the database opens with the view you used last.
- **A board** is a view that shows rows as cards, grouped by a choice column. In a new view, or in `…` → *Edit the view*, set *Show as* to *Board*. Without a choice column, it adds *Status* with *To do*, *Doing* and *Done*.
  - Drag a card to another column to change its choice, or up and down to move the row. In a sorted view, dragging changes only the choice.
  - Click a card to edit the whole row. `+` on a column adds a card there, and a right click deletes one.
  - A card shows the row's name and the next three filled columns. Move the columns in a table to choose which.
  - *Empty* appears while some card has no choice. To add or reorder the other columns, edit the choices of the column in a table.
- **Copied into another program,** it becomes a table in Google Sheets, Excel or a document, and a markdown table in plain text. Copied together with notes or ideas, it is always markdown.

## Formulas

Write a formula in any note, between `[[` and `]]`:

```md
[[rate = 41.5]]                          gives a value a name
In hryvnias: [[200 * rate]]              shows a result
Spent: [[sum(Expenses.amount)]]          reads a column of a database
Unpaid: [[sum(Expenses.Unpaid.amount)]]  only the rows of the view "Unpaid"
```

- **You see the result** on the canvas and in Interact. Hover it, or hold it on a phone, to see the formula. In Edit you see the formula, and typing `[[` offers the names you can use.
- **Names** ignore upper and lower case. Write a space as `_`: the column *Amount paid* is `Amount_paid`.
- **Functions:** `sum`, `average`, `min`, `max`, `count`, `round`, `abs`, `sqrt`, `floor`, `ceil`. `round(rate, 2)` keeps two digits.
- **Signs:** `+ - * / % ^`, `== != < > <= >=`, `and`, `or`, `not`. `a > 5 ? "many" : "few"` chooses, and `||` joins texts.
- **Only some rows:** make a view with a filter and name it in the formula, as with *Unpaid* above.
- **What a column gives:** empty cells and values that don't fit are skipped. A yes counts as 1 and a no as 0, a duration as minutes, a reference as the row's name. A date is text.
- **A long formula** may take several lines, in a paragraph of its own.
- **A mistake** shows in its place and breaks nothing else.
- **Renaming** a database, column or view corrects the formulas that use it. After renaming a value in a note, correct its formulas yourself: they show an unknown name.
- Inside code, `[[…]]` stays as you typed it.

### Where a name works

At first, a name works on its own canvas only: two ideas can each have a `rate`. To share names, right-click the canvas or the idea → *Names…*, and choose:

| Names inside | Effect |
| --- | --- |
| *As around it* | Follows the canvas around it. Every new idea starts so |
| *Shared* | This canvas and every idea inside it use one set of names. Choose it for a project |
| *Separate* | This canvas and each idea inside it have their own |

- **Everything global:** choose *Shared* on the first canvas. An idea inside with its own setting stays apart.
- The same dialog lists every name with its value and place. Click one to go there.
- If a name exists only elsewhere, the formula says where: *“Expenses” is in the idea “Money”*.

## Find

Ctrl + F searches this canvas and everything inside its ideas. Enter goes to the next match and opens the ideas on the way. The `.*` button switches to regular expressions. In a document, it searches that text only. In an open database, it shows only the rows or cards with that text, out of those the open view shows.

## Backup

*Storage and backup*: the disk icon at the top. Escape goes back to where you were.

**In Google Drive**, once you sign in:

- Changes are saved by themselves about two minutes later, into the folder `Notinger`. You may rename the folder or move it.
- Each device has one file per day, and the last 14 of them stay. Older ones go to the Drive trash.
- Google's sign-in lasts an hour. When something waits to be saved after that, *Continue the backup* appears at the top. One click is enough.
- The list shows the files of all your devices. In the menu of a file, **Add as an idea** puts its notes beside yours, and **Replace everything…** makes this device look like that file. Before replacing, your present notes are saved to Drive as a copy that is never cleaned up.
- The app sees only files it made. One you drop into the folder yourself doesn't show; use *Import a file* for it.
- It's a backup, not a sync. Nothing arrives from another device until you open its file.

**In a file:**

- **Export notes** saves everything into `notinger-<date>.json`.
- **The reminder:** without Drive, a week after the last export, a button at the top says how long ago it was. Click it to export. Until the first export, it says *Export notes*. It counts exports made in this browser.
- **Import a file** adds its notes to the first canvas, inside a new idea. Your own notes don't change, and one undo removes them again.
- **After losing everything:** *Replace everything…* with the last file from Drive. Or import a file, then right-click the new idea → *Unwrap*.

**How full things are** shows how close you are to each limit, with the closest first. A full bar means slower, not broken.

## Keys

| Keys | On a canvas | In a document |
| --- | --- | --- |
| Ctrl + − | Close the selected idea, or wrap the selection. Nothing selected: zoom out | Edit: wrap or unwrap. Interact: close the focused wrap |
| Ctrl + + | Open the selected idea. Nothing selected: zoom in | Interact: open the focused wrap |
| Ctrl + Shift + − / + | Close or open every level | Interact: close or open every wrap |
| Enter | Open the note, idea or database; label the link | |
| Escape | Clear the selection, then go up one level | Edit → Interact → canvas |
| Ctrl + E | | Switch Edit and Interact |
| Ctrl + B / I / K | | Bold, italic, link |
| Ctrl + Shift + X | | Strike through |
| Ctrl + D | Duplicate. In a table: copy the row | Edit: copy the line or the selected lines |
| Ctrl + Shift + 8 / 7 / 9 | | List, numbered list, checklist |
| Ctrl + C / X / V, Delete | Copy, cut, paste, delete | As in any text |
| Ctrl + Z, Ctrl + Shift + Z | Undo, redo | Undo, redo |
| Ctrl + F | Find | Find |

The `=` key works as `+`.

## Check everything

About 15 minutes, after a larger change or a library update. Every line was tried in the real app by a script on 2026-12-29 or 30 and worked. The exceptions are in *Databases* and *Formulas*: there, wrapping, deleting and undoing were only checked by the tests, and so were views and circles in formulas. How the themes look is for your eyes.

**Before you start:** export your notes. Then use a private browser window: it has its own empty Notinger and forgets it when closed.

Run `npm run test` first. Lines marked **T** are covered by it at least in part, so look at how they feel rather than whether they work.

**Canvas**

- [ ] Write three notes, one with `**bold**` → bold is shown.
- [ ] Zoom with Ctrl + wheel, move with Space + drag → no jumps.
- [ ] Link the notes in a row, and label one line → the label is on the line.
- [ ] Delete the middle note → its lines go too. Undo → the note and both lines are back. **T**
- [ ] Copy two linked notes and paste → the copy has its own line. **T**
- [ ] Reload → everything is where it was.

**Ideas**

- [ ] Wrap two notes that are both linked to a third → one line, marked `2×`. **T**
- [ ] Click the idea → it's only selected. Press its button → its notes are inside. Move one → only that one moves. **T**
- [ ] Drag the bottom edge of the preview, then reload → it keeps its height.
- [ ] Click empty space in the preview, press Escape → the idea is selected, and the preview stays. Enter → you're in the idea. **T**
- [ ] Press Ctrl + D on two linked notes → a copy with its own line. One undo removes it. **T**
- [ ] Unwrap → same arrangement, both lines back. Undo → wrapped again. **T**
- [ ] Wrap an idea together with a note, press Ctrl + Shift + `+` → both levels open. With Shift + `−` → both close. **T**
- [ ] Enter an idea, then Escape → you're one level up.

**Documents**

- [ ] Open a note with Enter → it's in Interact. Ctrl + E → Edit. **T**
- [ ] Try each toolbar button twice → the second press undoes the first.
- [ ] Type `- a`, Enter, `b`, Tab → the list continues, and `b` moves in.
- [ ] Wrap a sentence, and a word inside it. In Interact, open the outer one, then the inner one → each opens by itself.
- [ ] Turn a wrap into an idea → a link is left, and a click on it opens the idea. Back, then undo → the wrap is back. **T**
- [ ] Type a word and reload at once → the word is there. **T**
- [ ] Edit, leave the document, undo once → the whole session is gone. **T**

**Databases**

- [ ] New database, name it, open it with Enter → one column and one empty row. **T**
- [ ] Click its name at the top and type a new one → Enter saves, Escape cancels and stays in the database. The card on the canvas shows the new name. **T**
- [ ] Add a column of each type and fill a row → every value looks right. Reload → still there. **T**
- [ ] Move through the table with the arrow keys, and click beside a checkbox → it's ticked. **T**
- [ ] Drag a heading's edge, then reload → the width stays. **T**
- [ ] Copy the database on the canvas and paste it into Google Sheets → a table.
- [ ] Type a new choice into a choice cell → it's offered in the next row too. One undo takes back both. **T**
- [ ] Add a reference column to a second database, pick a row, then type a new name → the new row is in the other database. One undo takes back both. **T**
- [ ] Rename the referenced row → the new name shows. Delete it → the cell is empty. Undo → the name is back. **T**
- [ ] Copy both databases together and rename a row in the original → the copy keeps the old name. **T**
- [ ] Add two tags, a duration of 1.5 hours and a date and time → "1 hr 30 min", and the time you chose. Find finds each of them. One undo takes back one edit. **T**
- [ ] Click a card on a board, open its tags, press Escape → only the tags close. **T**
- [ ] Change a number column to a date and back → empty, then the numbers again. **T**
- [ ] Sort by a number, then filter by a yes-or-no column → the headings are marked, and the line below counts the hidden rows. **T**
- [ ] Tick a box so that the row no longer fits → it stays. Open another view and come back → it's gone. **T**
- [ ] Add a view, sort it, leave and reopen the database → the same view is open. The first view is unchanged. **T**
- [ ] Move that view to the left → the card on the canvas shows it.
- [ ] Move a row up from its menu → every view shows the new order, also after a reload. Sort the view → *Move up* is disabled. **T**
- [ ] Add a board to a database without a choice column → it brings *Status*. One undo takes back both. **T**
- [ ] Drag a card to another column, between two cards → it stays there, and one undo returns it. By touch, hold the card first. **T**
- [ ] Click a card, change a cell, press Escape while editing another → only that cell is cancelled. Escape again → the dialog closes. **T**
- [ ] Delete the column the board is grouped by → the board says so. Undo → it's back. **T**
- [ ] Ctrl + F in the database → only the matching rows. On the canvas → the database is found by a word in its rows. **T**
- [ ] Wrap it, then delete the idea and undo → the database is back with its rows. **T**

**Formulas**

- [ ] Write `[[rate = 41.5]]` in one note and `[[2 * rate]]` in another → `rate = 41.5` and `83`. Hover → the formula. **T**
- [ ] Type `[[` and the first letters of a database → its columns are offered. Enter takes one. **T**
- [ ] Show `[[sum(Expenses.amount)]]` and change a cell → the result follows. **T**
- [ ] Do the same through a filtered view → only its rows count. **T**
- [ ] Rename the column → the formula has the new name. One undo takes back both. **T**
- [ ] Wrap the database into an idea → the formula says where it went. *Names…* → *Shared* on the canvas → the result is back. **T**
- [ ] Write `[[a = b]]` and `[[b = a]]` → both show a mistake, and the other results stay.

**Find** (import `seeds/c7one.json` first)

- [ ] Search `persist` → three matches with their places. Enter → the idea around the match opens. **T**
- [ ] Switch on `.*` and search `pers.st` → the same matches.

**Backup**

- [ ] In the private window, write the first note → *Export notes* appears at the top. Click it → a file is saved and the button leaves. **T**
- [ ] Import `README.md` → "This file isn't a Notinger backup", and nothing changes. **T**
- [ ] Sign in to Google on *Storage and backup* → "Everything is saved", and the file is in the list. The export button is gone. **T**
- [ ] Write a note, wait two minutes → the time of the file in the list is new. **T**
- [ ] *Replace everything…* → the notes of the file, and a new file marked "kept". Undo → your notes are back. **T**
- [ ] Export, then import that file → a new idea with a copy of everything. Undo → it's gone. **T**

**Look**

- [ ] Switch to three themes, and click the last one again to make it dark → notes, lines, wraps and the editor all follow.
- [ ] Switch to Ukrainian → menus, buttons and messages are in Ukrainian. Theme and setting names stay in English for now.
- [ ] Make the window as narrow as a phone → you can read, open and enter.

Something fails? Add a line to *Issues* in [ideation.md](ideation.md).

## The real test

Take a conspect that is hard to read today and rebuild it here. Leave it for a week, then reopen it. The main thought should be clear from the top level alone, and any detail a few clicks away. Whatever got in the way belongs in the *Inbox* of [ideation.md](ideation.md), and matters more than anything planned there.
