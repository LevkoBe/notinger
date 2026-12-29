import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { imitateBrowser, openApp, stopImitatingBrowser, storageSettled } from "../../__tests__/testApp";

const reminder = () => within(document.querySelector("header")!).queryByRole("button", { name: /^Export notes/, hidden: true });

beforeEach(async () => {
  await imitateBrowser();
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:notes", revokeObjectURL: () => undefined }));
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
});
afterEach(() => {
  stopImitatingBrowser();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function openAppOn(day: string, databaseName: string) {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${day}T12:00:00`) });
  return openApp(databaseName);
}

it("stays away from an empty notebook and appears with the first note", async () => {
  const app = await openApp();
  expect(reminder()).toBeNull();
  app.perform(({ commands }) => commands.create(undefined, { x: 0, y: 0 }, "First"));
  expect(reminder()).not.toBeNull();
});

it("leaves after an export and returns a week later with the number of days", async () => {
  const firstVisit = await openAppOn("2026-12-01", "reminded");
  firstVisit.perform(({ commands }) => commands.create(undefined, { x: 0, y: 0 }, "Mine"));
  fireEvent.click(reminder()!);
  expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledOnce();
  expect(reminder()).toBeNull();
  await storageSettled();
  firstVisit.close();

  const visitAfterSixDays = await openAppOn("2026-12-07", "reminded");
  expect(visitAfterSixDays.current().notes).toHaveLength(1);
  expect(reminder()).toBeNull();
  visitAfterSixDays.close();

  await openAppOn("2026-12-13", "reminded");
  expect(reminder()?.textContent).toBe("Last export: 12 days ago");
});

it("counts an export made in the settings", async () => {
  const app = await openApp();
  app.perform(({ commands }) => commands.create(undefined, { x: 0, y: 0 }, "Mine"));
  expect(reminder()).not.toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /settings/i }));
  await screen.findByLabelText("Import a file");
  fireEvent.click(screen.getByText("Export notes", { selector: "[role=dialog] button" }));
  expect(reminder()).toBeNull();
});
