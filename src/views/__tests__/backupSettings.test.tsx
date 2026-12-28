import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import { imitateBrowser, openApp, stopImitatingBrowser } from "../../__tests__/testApp";

let app: Awaited<ReturnType<typeof openApp>>;

beforeEach(async () => {
  await imitateBrowser();
  app = await openApp();
});
afterEach(stopImitatingBrowser);

const exportedFile = { notes: { version: 1, data: [{ id: "a", kind: "note", text: "Imported", x: 0, y: 0 }] } };

async function chooseFile(name: string, content: unknown) {
  fireEvent.click(screen.getByRole("button", { name: /settings/i }));
  await screen.findByLabelText("Import a file");
  const fileInput = document.querySelector("input[type=file][accept]")!;
  const file = new File([JSON.stringify(content)], name, { type: "application/json" });
  await act(async () => void fireEvent.change(fileInput, { target: { files: [file] } }));
}

const noteWithText = (text: string) => app.current().notes.find((note) => note.text === text);

it("puts the file into an idea named after it, on the canvas of the open document", async () => {
  const [idea, note] = app.perform(({ commands }) => {
    const id = commands.create(undefined, { x: 0, y: 0 }, "Mine");
    return [commands.wrap([id]), id];
  });
  await app.goTo(note);
  await chooseFile("my.notes.json", exportedFile);
  await waitFor(() => expect(noteWithText("my.notes")?.parentId).toBe(idea));
  expect(noteWithText("Imported")?.parentId).toBe(noteWithText("my.notes")!.id);
  expect(screen.getByRole("link", { name: "my.notes" }).getAttribute("href")).toBe(`#/${noteWithText("my.notes")!.id}`);
});

it("refuses a wrong file and changes nothing", async () => {
  await chooseFile("theme.json", { theme: "dark" });
  await screen.findByText(/isn't a Notinger/);
  expect(app.current().notes).toEqual([]);
});
