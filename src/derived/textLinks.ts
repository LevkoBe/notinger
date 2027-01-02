import { hashHrefOf, hashPathOf } from "@levkobe/c7one-dev";

const noteAddress = /https?:\/\/[^\s()<>[\]#]+#\/([\w-]+)/g;
const linkAddress = /(?<=\]\()#\/[^\s)]+/g;

export function withRedirectedLinks(markdown: string, newIdById: ReadonlyMap<string, string>): string {
  return markdown.replace(linkAddress, (href) => {
    const newId = newIdById.get(hashPathOf(href) ?? "");
    return newId === undefined ? href : hashHrefOf(newId);
  });
}

function escapedForLinkText(text: string): string {
  return text.replace(/[\\[\]]/g, "\\$&");
}

export function withShortNoteLinks(
  pastedText: string,
  textBefore: string,
  titleOf: (noteId: string) => string | undefined,
): string {
  return pastedText.replace(noteAddress, (address: string, noteId: string, offset: number) => {
    const title = titleOf(noteId);
    if (title === undefined) return address;
    const precedingText = textBefore + pastedText.slice(0, offset);
    if (precedingText.endsWith("](")) return hashHrefOf(noteId);
    const linkText = escapedForLinkText(title);
    return precedingText.endsWith("[") ? linkText : `[${linkText}](${hashHrefOf(noteId)})`;
  });
}
