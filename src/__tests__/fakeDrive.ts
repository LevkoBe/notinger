import { vi } from "vitest";

interface DriveItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  parents?: string[];
  appProperties?: Record<string, string>;
  content?: unknown;
}

const uploadSession = "https://www.googleapis.com/upload-session/";

export class FakeDrive {
  readonly items: DriveItem[] = [];
  isOffline = false;

  install(): void {
    vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => this.respond(new URL(url), init));
    vi.stubGlobal("google", {
      accounts: {
        oauth2: {
          initTokenClient: ({ callback }: { callback: (token: unknown) => void }) => ({
            requestAccessToken: () => callback({ access_token: "token", expires_in: 3600 }),
          }),
          revoke: () => undefined,
        },
      },
    });
  }

  get files(): DriveItem[] {
    return this.items.filter(({ parents }) => parents !== undefined);
  }

  private respond(url: URL, { method = "GET", body }: RequestInit): Response {
    if (this.isOffline) throw new TypeError("Failed to fetch");
    const sent = typeof body === "string" ? JSON.parse(body) : undefined;
    const itemId = url.pathname.split("/").pop();
    const item = this.items.find(({ id }) => id === itemId);
    if (url.pathname.endsWith("userinfo")) return Response.json({ email: "someone@example.com" });
    if (url.pathname.endsWith("about")) return Response.json({ storageQuota: { usage: "1000000000", limit: "15000000000" } });
    if (url.href.startsWith(uploadSession)) {
      item!.content = sent;
      return Response.json({});
    }
    if (method !== "GET") {
      const saved = this.save(item, sent);
      return Response.json({ id: saved.id }, { headers: { Location: uploadSession + saved.id } });
    }
    if (item) return Response.json(url.searchParams.get("alt") === "media" ? item.content : { trashed: false });
    const looksInside = url.searchParams.get("q")!.includes("in parents");
    return Response.json({ files: looksInside ? this.files : this.items.filter(({ parents }) => !parents) });
  }

  private save(existing: DriveItem | undefined, metadata: Partial<DriveItem>): DriveItem {
    const modifiedTime = new Date().toISOString();
    if (existing) return Object.assign(existing, metadata, { modifiedTime });
    const item = { id: `item-${this.items.length}`, name: "", mimeType: "", modifiedTime, ...metadata };
    this.items.push(item);
    return item;
  }
}
