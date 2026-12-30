import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import { imitateBrowser, openApp, press, stopImitatingBrowser, storageSettled } from "../../__tests__/testApp";

beforeEach(imitateBrowser);
afterEach(stopImitatingBrowser);

const cells = () => screen.getAllByRole("cell");

async function pickOption(fieldLabel: string, optionLabel: string) {
  const select = await screen.findByRole("combobox", { name: fieldLabel });
  await waitFor(() => expect(select).toHaveProperty("disabled", false));
  press("Enter", {}, select);
  fireEvent.click(await screen.findByRole("option", { name: optionLabel }));
}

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

it("adds a reference column, picks a row by its name and opens the other database from the column's menu", async () => {
  const app = await openApp();
  const shopsId = app.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "Shop name"));
  app.perform(({ commands }) => commands.edit(shopsId, "Shops"));
  const expensesId = app.perform(({ commands }) => commands.createDatabase(undefined, { x: 900, y: 0 }, "What"));
  await app.goTo(expensesId);

  fireEvent.click(screen.getByRole("button", { name: "Add a column" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Shop" } });
  await pickOption("Type", "Reference");
  await pickOption("Refers to", "Shops");
  fireEvent.click(await screen.findByRole("button", { name: "Save" }));

  await waitFor(() => expect(cells()).toHaveLength(3));
  fireEvent.click(cells()[1]);
  fireEvent.mouseDown(await screen.findByRole("option", { name: "Untitled row" }));
  fireEvent.click(screen.getByRole("option", { name: "Untitled row" }));
  await waitFor(() => expect(cells()[1].textContent).toBe("Untitled row"));

  press("Enter", {}, screen.getByRole("button", { name: "Shop" }));
  expect(await screen.findByRole("menuitem", { name: "Edit the column" })).toBeTruthy();
  fireEvent.click(screen.getByRole("menuitem", { name: "Open “Shops”" }));
  await waitFor(() => expect(location.hash).toBe(`#/${shopsId}`));
});

it("sorts a view of its own, opens it again next time and leaves the first view alone", async () => {
  const app = await openApp("with two views");
  const id = app.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  await app.goTo(id);
  fireEvent.click(screen.getByRole("button", { name: "New view" }));
  fireEvent.change(await screen.findByRole("textbox", { name: "Name" }), { target: { value: "By name" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  const isOpen = (name: string) => screen.getByRole("tab", { name }).getAttribute("aria-selected") === "true";
  await waitFor(() => expect(isOpen("By name")).toBe(true));

  press("Enter", {}, screen.getAllByRole("button", { name: "What" })[0]);
  fireEvent.click(await screen.findByRole("menuitem", { name: "Sort descending" }));
  const sortOf = () => screen.getByRole("columnheader", { name: /^What/ }).getAttribute("aria-sort");
  await waitFor(() => expect(sortOf()).toBe("descending"));
  await storageSettled();
  app.close();

  const reopened = await openApp("with two views");
  await waitFor(() => expect(isOpen("By name")).toBe(true));
  expect(sortOf()).toBe("descending");
  fireEvent.mouseDown(screen.getByRole("tab", { name: "Table" }));
  await waitFor(() => expect(sortOf()).toBeNull());
  reopened.close();
});
