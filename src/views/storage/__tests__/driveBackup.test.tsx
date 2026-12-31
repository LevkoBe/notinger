import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { DriveBackup } from "@levkobe/c7one-dev/data-drive";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { FakeDrive } from "../../../__tests__/fakeDrive";
import { imitateBrowser, openApp, press, stopImitatingBrowser } from "../../../__tests__/testApp";

let drive: FakeDrive;
let driveBackup: DriveBackup;
let app: Awaited<ReturnType<typeof openApp>>;

beforeEach(async () => {
  await imitateBrowser();
  drive = new FakeDrive();
  drive.install();
  driveBackup = new DriveBackup({ clientId: "client", appId: "notinger", folderName: "Notinger", saveDelaySeconds: 0.05 });
  app = await openApp(undefined, driveBackup);
});
afterEach(() => {
  stopImitatingBrowser();
  vi.useRealTimers();
});

const write = (text: string) => app.perform(({ commands }) => commands.create(undefined, { x: 0, y: 0 }, text));
const noteTexts = () => app.current().notes.map(({ text }) => text);
const textsIn = (content: unknown) => (content as { notes: { data: { text: string }[] } }).notes.data.map(({ text }) => text);
const headerButton = (name: RegExp) => within(document.querySelector("header")!).queryByRole("button", { name });

async function signIn() {
  await app.goTo("storage");
  fireEvent.click(screen.getByRole("button", { name: "Sign in with Google" }));
  await screen.findByText("Everything is saved");
}

async function chooseFileAction(name: RegExp) {
  fireEvent.keyDown(await screen.findByRole("button", { name: /What to do with/ }), { key: "Enter" });
  fireEvent.click(await screen.findByRole("menuitem", { name }));
}

it("saves later changes by itself and stops asking for exports", async () => {
  write("First");
  expect(headerButton(/^Export notes/)).not.toBeNull();
  await signIn();
  expect(headerButton(/^Export notes/)).toBeNull();
  expect(drive.files.map(({ content }) => textsIn(content))).toEqual([["First"]]);

  write("Second");
  await waitFor(() => expect(drive.files.map(({ content }) => textsIn(content))).toEqual([["First", "Second"]]));
});

it("never saves an empty notebook over the notes", async () => {
  const id = write("First");
  await signIn();
  app.perform(({ commands }) => commands.delete({ noteIds: [id] }));
  await act(() => new Promise((resolve) => setTimeout(resolve, 150)));
  expect(noteTexts()).toEqual([]);
  expect(textsIn(drive.files[0].content)).toEqual(["First"]);
});

it("asks to continue the backup once the sign-in has run out and something changed", async () => {
  write("First");
  await signIn();
  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 2 * 3_600_000 });
  expect(headerButton(/^Continue the backup/)).toBeNull();
  write("Second");
  await waitFor(() => expect(headerButton(/^Continue the backup/)).not.toBeNull());
  fireEvent.click(headerButton(/^Continue the backup/)!);
  await waitFor(() => expect(textsIn(drive.files[drive.files.length - 1].content)).toEqual(["First", "Second"]));
  expect(headerButton(/^Continue the backup/)).toBeNull();
});

it("adds a file as an idea beside the notes", async () => {
  write("First");
  await signIn();
  await chooseFileAction(/Add as an idea/);
  const link = await screen.findByRole("link", { name: /^Notinger/ });
  expect(noteTexts().filter((text) => text === "First")).toHaveLength(2);
  expect(link.getAttribute("href")).toBe(`#/${app.current().notes.find(({ kind }) => kind === "idea")!.id}`);
});

it("keeps a copy before replacing all notes, and undo brings them back", async () => {
  write("Old");
  await signIn();
  vi.spyOn(driveBackup, "readFile").mockResolvedValue({ notes: { version: 3, data: [{ id: "a", kind: "note", text: "From Drive", x: 0, y: 0 }] } });
  await chooseFileAction(/Replace everything/);
  fireEvent.click(await screen.findByRole("button", { name: /^Replace everything/ }));
  await waitFor(() => expect(noteTexts()).toEqual(["From Drive"]));
  const keptFile = drive.files.find(({ appProperties }) => appProperties!.kind === "kept")!;
  expect(textsIn(keptFile.content)).toEqual(["Old"]);
  app.perform(({ history }) => history.undo());
  expect(noteTexts()).toEqual(["Old"]);
});

it("replaces nothing when the copy can't be saved", async () => {
  write("Old");
  await signIn();
  await chooseFileAction(/Replace everything/);
  const confirm = await screen.findByRole("button", { name: /^Replace everything/ });
  drive.isOffline = true;
  fireEvent.click(confirm);
  await screen.findByRole("alert");
  expect(noteTexts()).toEqual(["Old"]);
  expect(drive.files).toHaveLength(1);
});

it("shows how full things are, and Escape returns to the place it was opened from", async () => {
  const id = write("0123456789");
  await app.goTo(id);
  fireEvent.click(headerButton(/Storage and backup/)!);
  const meter = await screen.findByText("Characters in the longest note");
  expect(meter.closest("li")!.textContent).toContain("10 of 1,000,000");
  press("Escape", {}, document.body);
  await waitFor(() => expect(location.hash).toBe(`#/${id}`));
});
