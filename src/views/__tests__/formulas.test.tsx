import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { imitateBrowser, itemElement, openApp, stopImitatingBrowser } from "../../__tests__/testApp";

let app: Awaited<ReturnType<typeof openApp>>;

beforeEach(async () => {
  await imitateBrowser();
  app = await openApp();
});
afterEach(stopImitatingBrowser);

const write = (text: string, canvasId?: string) => app.perform(({ commands }) => commands.create(canvasId, { x: 0, y: 0 }, text));
const wrap = (noteIds: string[], summary: string) => {
  const id = app.perform(({ commands }) => commands.wrap(noteIds));
  app.perform(({ commands }) => commands.edit(id, summary));
  return id;
};
const shownIn = (element: Element | null) => element?.querySelector("[data-c7-formula]")?.textContent;

async function openNames(target: Element) {
  fireEvent.contextMenu(target);
  fireEvent.click(await screen.findByRole("menuitem", { name: "Names…" }));
  return screen.findByRole("dialog", { name: /Names in/ });
}

it("shows results on the canvas and in a document, and follows the definition", async () => {
  const rateId = write("[[rate = 41.5]]");
  const useId = write("Now [[rate * 2]]");
  await waitFor(() => expect(shownIn(itemElement(useId))).toBe("83"));
  expect(shownIn(itemElement(rateId))).toBe("rate = 41.5");
  app.perform(({ commands }) => commands.edit(rateId, "[[rate = 2]]"));
  expect(shownIn(itemElement(useId))).toBe("4");
  await app.goTo(useId);
  await waitFor(() => expect(shownIn(document.querySelector("[data-c7-md-document]"))).toBe("4"));
});

it("says in which idea a missing name is", async () => {
  const useId = write("[[rate * 2]]");
  wrap([write("[[rate = 2]]")], "Money");
  await waitFor(() => expect(shownIn(itemElement(useId))).toBe("“rate” is in the idea “Money”"));
});

describe("the names of a canvas", () => {
  it("are listed with their values and lead to their notes", async () => {
    const rateId = write("[[rate = 41.5]]");
    write("[[total = rate * 2]] [[broken = nothing]]");
    const ideaId = wrap([write("[[inside = 1]]")], "Money");
    app.perform(({ commands }) => commands.shareNames(undefined, "shared"));

    const dialog = await openNames(itemElement(ideaId));
    const names = within(dialog)
      .getAllByRole("button")
      .map(({ textContent }) => textContent)
      .filter((text) => text?.includes("Canvas"));
    expect(names).toEqual(["broken = MistakeCanvas", "inside = 1Canvas › Money", "rate = 41.5Canvas", "total = 83Canvas"]);
    expect(dialog.textContent).toContain("These names are shared by “Canvas”.");

    fireEvent.click(within(dialog).getByRole("button", { name: /^rate/ }));
    await waitFor(() => expect(location.hash).toBe(`#/${rateId}`));
  });

  it("can be shared or kept apart from the dialog", async () => {
    const ideaId = wrap([write("[[inside = 1]]")], "Money");
    const dialog = await openNames(itemElement(ideaId));
    fireEvent.click(within(dialog).getByText("Shared"));
    expect(app.noteById(ideaId)?.names).toBe("shared");
    fireEvent.click(within(dialog).getByText("As around it"));
    expect(app.noteById(ideaId)?.names).toBeUndefined();
  });
});
