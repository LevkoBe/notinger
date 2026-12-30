import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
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

it("adds a tags column, fills a cell in a dialog and keeps it after reopening", async () => {
  const app = await openApp("with tags");
  const id = app.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  await app.goTo(id);
  fireEvent.click(screen.getByRole("button", { name: "Add a column" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Labels" } });
  await pickOption("Type", "Tags");
  fireEvent.click(await screen.findByRole("button", { name: "Save" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  fireEvent.click(within(cells()[1]).getByRole("button"));
  const input = await screen.findByRole("textbox", { name: "Labels" });
  fireEvent.change(input, { target: { value: "home" } });
  press("Enter", {}, input);
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(cells()[1].textContent).toBe("home"));
  expect(location.hash).toBe(`#/${id}`);
  await storageSettled();
  app.close();

  await openApp("with tags");
  await waitFor(() => expect(cells()[1].textContent).toBe("home"));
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

it("makes a board that brings its own column, fills it, edits a row in its dialog and outlives its column", async () => {
  const app = await openApp();
  const id = app.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  await app.goTo(id);
  fireEvent.click(screen.getByRole("button", { name: "New view" }));
  fireEvent.change(await screen.findByRole("textbox", { name: "Name" }), { target: { value: "By status" } });
  await pickOption("Show as", "Board");
  expect((await screen.findByRole("combobox", { name: "Grouped by" })).textContent).toContain("New column “Status”");
  await waitFor(() => fireEvent.click(screen.getByRole("button", { name: "Save" })));

  const column = (name: string) => document.querySelector<HTMLElement>(`[data-c7-board-column="${name}"]`)!;
  await waitFor(() => expect(column("Doing")).not.toBeNull());
  expect(column("").textContent).toContain("Untitled row");
  fireEvent.click(within(column("Doing")).getByRole("button", { name: "Add a card" }));
  const newCard = within(column("Doing")).getByRole("textbox");
  fireEvent.change(newCard, { target: { value: "Pay rent" } });
  press("Enter", {}, newCard);
  await waitFor(() => expect(column("Doing").textContent).toContain("Pay rent"));

  fireEvent.click(within(column("Doing")).getByText("Pay rent"));
  const dialog = await screen.findByRole("dialog", { name: "Pay rent" });
  fireEvent.click(within(within(dialog).getByRole("group", { name: "Status" })).getByRole("button"));
  const done = await screen.findByRole("option", { name: "Done" });
  fireEvent.mouseDown(done);
  fireEvent.click(done);
  await waitFor(() => expect(column("Done").textContent).toContain("Pay rent"));
  press("Escape", {}, dialog);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  fireEvent.mouseDown(screen.getByRole("tab", { name: "Table" }));
  press("Enter", {}, within(await screen.findByRole("columnheader", { name: "Status" })).getByRole("button"));
  fireEvent.click(await screen.findByRole("menuitem", { name: "Delete the column" }));
  await waitFor(() => expect(screen.queryByRole("columnheader", { name: "Status" })).toBeNull());
  fireEvent.mouseDown(screen.getByRole("tab", { name: "By status" }));
  expect(await screen.findByText(/grouped this board is gone/)).toBeTruthy();
  app.perform(({ history }) => history.undo());
  await waitFor(() => expect(column("Done").textContent).toContain("Pay rent"));
});

it("moves a row up from its menu, but not while the view is sorted", async () => {
  const app = await openApp();
  const id = app.perform(({ commands }) => commands.createDatabase(undefined, { x: 0, y: 0 }, "What"));
  await app.goTo(id);
  fireEvent.click(screen.getByRole("button", { name: "Add a row" }));
  fireEvent.click(cells()[2]);
  const input = screen.getByRole("textbox", { name: "What" });
  fireEvent.change(input, { target: { value: "Milk" } });
  press("Enter", {}, input);
  const names = () => [cells()[0].textContent, cells()[2].textContent];
  const openRowMenu = (index: number) => press("Enter", {}, screen.getAllByRole("button", { name: "Actions" })[index]);
  openRowMenu(1);
  fireEvent.click(await screen.findByRole("menuitem", { name: "Move up" }));
  await waitFor(() => expect(names()).toEqual(["Milk", ""]));

  press("Enter", {}, screen.getAllByRole("button", { name: "What" })[0]);
  fireEvent.click(await screen.findByRole("menuitem", { name: "Sort ascending" }));
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  openRowMenu(1);
  expect((await screen.findByRole("menuitem", { name: "Move up" })).getAttribute("aria-disabled")).toBe("true");
});
