import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import { imitateBrowser, itemElement, openApp, press, stopImitatingBrowser } from "../../__tests__/testApp";

beforeEach(imitateBrowser);
afterEach(stopImitatingBrowser);

const breadcrumb = () => within(screen.getByRole("navigation", { name: "Breadcrumb" }));
const openName = () => breadcrumb().queryByRole("button");
const field = () => breadcrumb().queryByRole<HTMLInputElement>("textbox", { name: "Rename" });

function rename(name: string, finishingKey = "Enter") {
  fireEvent.click(openName()!);
  fireEvent.change(field()!, { target: { value: name } });
  press(finishingKey, {}, field()!);
}

it("renames an open database, also on its canvas, in one undo step", async () => {
  const app = await openApp();
  const id = app.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  await app.goTo(id);
  expect(openName()!.textContent).toBe("Untitled database");
  fireEvent.click(openName()!);
  expect(field()!.value).toBe("");
  press("Escape", {}, field()!);

  rename("Expenses");
  expect(openName()!.textContent).toBe("Expenses");
  rename("Money", "Escape");
  expect(openName()!.textContent).toBe("Expenses");
  expect(location.hash).toBe(`#/${id}`);

  rename("Money");
  app.perform(({ history }) => history.undo());
  expect(openName()!.textContent).toBe("Expenses");
  press("Escape", {}, document.body);
  await waitFor(() => expect(itemElement(id).textContent).toContain("Expenses"));
});

it("renames an open idea, but neither a note nor the first canvas", async () => {
  const app = await openApp();
  const noteId = app.perform(({ commands }) => commands.create(undefined, { x: 0, y: 0 }, "Rotation"));
  const ideaId = app.perform(({ commands }) => commands.wrap([noteId]));
  expect(openName()).toBeNull();
  await app.goTo(ideaId);
  rename("Trees");
  expect(app.noteById(ideaId)!.text).toBe("Trees");
  await app.goTo(noteId);
  await waitFor(() => expect(breadcrumb().getByText("Rotation")).toBeTruthy());
  expect(openName()).toBeNull();
});
