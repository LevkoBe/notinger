import { hashHrefOf, hashPathOf } from "@levkobe/c7one-dev";

const linkAddress = /(?<=\]\()#\/[^\s)]+/g;

export function withRedirectedLinks(markdown: string, newIdById: ReadonlyMap<string, string>): string {
  return markdown.replace(linkAddress, (href) => {
    const newId = newIdById.get(hashPathOf(href) ?? "");
    return newId === undefined ? href : hashHrefOf(newId);
  });
}
