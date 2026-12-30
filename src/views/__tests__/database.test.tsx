import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import { imitateBrowser, openApp, press, stopImitatingBrowser, storageSettled } from "../../__tests__/testApp";

beforeEach(imitateBrowser);
afterEach(stopImitatingBrowser);

const cells = () => screen.getAllByRole("cell");

it("opens full screen, keeps an edited cell and returns to its canvas", async () => {
  const app = await openApp("with a database");
  const id = app.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  await app.goTo(id);

  fireEvent.click(cells()[0]);
  const input = screen.getByRole("textbox", { name: "What" });
  fireEvent.change(input, { target: { value: "Milk" } });
  press("Enter", {}, input);
  expect(cells()[0].textContent).toBe("Milk");
  fireEvent.click(screen.getByRole("button", { name: "Add a row" }));
  await storageSettled();
  app.close();

  await openApp("with a database");
  await waitFor(() => expect(cells()[0].textContent).toBe("Milk"));
  act(() => (document.activeElement as HTMLElement).blur());
  press("Escape");
  await waitFor(() => expect(location.hash.replace(/^#?\/?/, "")).toBe(""));
});

it("filters the rows by what is typed into Find", async () => {
  const app = await openApp();
  const id = app.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  await app.goTo(id);
  fireEvent.click(screen.getByRole("button", { name: "Add a row" }));
  fireEvent.click(cells()[0]);
  const input = screen.getByRole("textbox", { name: "What" });
  fireEvent.change(input, { target: { value: "Milk" } });
  press("Enter", {}, input);

  press("f", { code: "KeyF", ctrlKey: true });
  const rowCount = () => document.querySelectorAll("tbody tr").length;
  expect(rowCount()).toBe(2);
  fireEvent.change(await screen.findByRole("textbox"), { target: { value: "milk" } });
  await waitFor(() => expect(rowCount()).toBe(1));
});
