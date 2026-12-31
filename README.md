# Notinger

**A note app for material that is too complex for plain text.**

Plain notes put everything on one level: the main thought, the details and the exceptions all look alike, and you have to hold all of it at once. Notinger gives notes two more dimensions:

- **Space.** Notes lie on an endless canvas. Where something is, and what it's connected to, carries meaning.
- **Depth.** Any part can be wrapped into a few words and opened again when you need the detail. A page of text becomes one sentence, and ten notes become one tag.

So you read the main thought first and go deeper only where you want to.

## What makes it different

- **One operation for everything.** Select some text or a group of notes, press Ctrl + −, and give it a short summary. It works the same way at both sizes, and as deep as you like.
- **Wrapping never breaks connections.** A line to a wrapped note goes to its tag instead. Unwrap it, and every line is back where it was.
- **Look inside without leaving.** A click opens an idea in place, with its contents live. Enter goes all the way in.
- **Notes are markdown.** You can copy them into any other app. There's a toolbar and a guide for those who don't know markdown.

## Compared with others

| | Good at | What Notinger does differently |
| --- | --- | --- |
| [Notion](https://www.notion.com/product/features) | Pages, databases, working together | Notes have a place, not only an order. Everything works without a connection; Notion opens only [downloaded pages offline](https://www.notion.com/help/use-pages-offline), and only in its desktop and phone apps. |
| [Obsidian](https://obsidian.md/canvas) | Your notes as plain files, a canvas, many plugins | Closing a group into a summary is the core of the app. In Obsidian's canvas, folding groups comes [from plugins](https://community.obsidian.md/plugins/canvas-folding). |
| [Miro](https://help.miro.com/hc/en-us/articles/360017730973-Structuring-board-content) | Boards for teams, with frames and groups | Made for one person studying: long texts, and levels inside the text itself. |

**Choose one of them instead** if you need to share notes, use them on several devices, or need calendars, charts or formulas inside database cells today. Obsidian is also the safer choice if you want every note as a file on your disk.

## Can I trust it with my notes?

**Protected:** text is saved while you type, even if you close the tab in the middle of a word. Every action can be undone. If a save fails, the app says so. It was measured with 10,000 notes, and stays quick up to about 2,000.

**Backed up, if you turn it on:** open *Storage and backup* (the disk icon) and sign in to Google. From then on your changes are saved by themselves into one folder of your Google Drive, one file per day and device, for the last 14 days. Google's sign-in lasts an hour, so a button at the top asks you to continue when something is waiting. Without Drive, export a file every week you write; a button reminds you.

**Not protected without a backup:** the notes live **in one browser, on one device**. Clearing the browser's data deletes them. There's no trash, and undo ends when the page is closed.

**It's a backup, not a sync:** each device has its own notes. To move them, open the file from Drive on the other device.

Notes go nowhere but your browser and your own Drive ([privacy](public/privacy.html)). The numbers, the risks and the ways out are in [docs/limits.md](docs/limits.md).

## Run it

**Online:** <https://levkobe.github.io/notinger/>. Every push to `main` updates it. [docs/setup.md](docs/setup.md) has the one-time steps for the deployment and for Google Drive.

**On your computer:**

```sh
npm install
npm run build && npm run preview
```

Then open <http://localhost:7412>. The library comes from GitHub Packages, so npm needs a GitHub token that may read packages. While working on the app, use `npm run dev` instead: same address, same notes. `npm run test` runs the tests.

**To learn it by doing,** open *Storage and backup* (the disk icon) and import `seeds/Learn Notinger.json`: a course in six short levels, each with an optional deeper part.

**To see a large example,** import `seeds/c7one.json`: 184 notes about the C7ONE library, folded into levels.

## Every address has its own notes

The browser keeps the notes for one exact address, port included. So the online app starts empty, and doesn't show what you wrote at `localhost:7412`. To move, export a file there and import it here. On another port, or on `127.0.0.1` instead of `localhost`, Notinger opens empty, as if the notes were lost. They're still at the old address.

So the port is fixed in `vite.config.ts`. If another program uses it, Notinger doesn't start: stop that program and try again. If the port ever has to change, export a backup first and import it at the new address.

## Documents

| | |
| --- | --- |
| [docs/guide.md](docs/guide.md) | How to use it, and how to check that everything works |
| [docs/ideation.md](docs/ideation.md) | What's next, known issues, ideas |
| [docs/design.md](docs/design.md) | How it works inside, and why |
| [docs/setup.md](docs/setup.md) | Deployment and Google Drive, once |
| [docs/limits.md](docs/limits.md) | What can go wrong, and when it gets slow |
