// Thin Notion REST client. All FounderOS persistence flows through these helpers.

const BASE = "https://api.notion.com/v1";
const VERSION = "2022-06-28";

function token() {
  const t = process.env.NOTION_TOKEN;
  if (!t) throw new Error("NOTION_TOKEN missing");
  return t;
}

async function n<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token()}`,
      "Notion-Version": VERSION,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Notion ${res.status}: ${text}`);
  return JSON.parse(text) as T;
}

// ---- Generic helpers ----

export interface NotionPage {
  id: string;
  created_time: string;
  last_edited_time: string;
  properties: Record<string, NotionProperty>;
}

export type NotionProperty =
  | { type: "title"; title: { plain_text: string }[] }
  | { type: "rich_text"; rich_text: { plain_text: string }[] }
  | { type: "select"; select: { name: string } | null }
  | { type: "number"; number: number | null }
  | { type: "date"; date: { start: string; end?: string | null } | null }
  | { type: "url"; url: string | null }
  | { type: "email"; email: string | null }
  | { type: "checkbox"; checkbox: boolean };

export function title(p?: NotionProperty): string {
  if (p?.type !== "title") return "";
  return p.title.map((t) => t.plain_text).join("");
}
export function text(p?: NotionProperty): string {
  if (p?.type !== "rich_text") return "";
  return p.rich_text.map((t) => t.plain_text).join("");
}
export function sel(p?: NotionProperty): string | undefined {
  if (p?.type !== "select") return undefined;
  return p.select?.name;
}
export function num(p?: NotionProperty): number | undefined {
  if (p?.type !== "number") return undefined;
  return p.number ?? undefined;
}
export function dateOf(p?: NotionProperty): string | undefined {
  if (p?.type !== "date") return undefined;
  return p.date?.start;
}
export function url(p?: NotionProperty): string | undefined {
  if (p?.type !== "url") return undefined;
  return p.url ?? undefined;
}
export function email(p?: NotionProperty): string | undefined {
  if (p?.type !== "email") return undefined;
  return p.email ?? undefined;
}

// ---- Builders for write paths ----

export const P = {
  title: (v: string) => ({ title: [{ text: { content: v } }] }),
  text: (v?: string) =>
    v ? { rich_text: [{ text: { content: v.slice(0, 1900) } }] } : { rich_text: [] },
  select: (v?: string) => (v ? { select: { name: v } } : { select: null }),
  number: (v?: number | null) => ({ number: v ?? null }),
  date: (v?: string | null) => ({ date: v ? { start: v } : null }),
  url: (v?: string | null) => ({ url: v ?? null }),
  email: (v?: string | null) => ({ email: v ?? null }),
};

// ---- Core CRUD over any DB ----

export async function queryAll(databaseId: string): Promise<NotionPage[]> {
  const out: NotionPage[] = [];
  let cursor: string | undefined;
  do {
    const body: Record<string, unknown> = { page_size: 100 };
    if (cursor) body.start_cursor = cursor;
    const res = await n<{ results: NotionPage[]; next_cursor: string | null; has_more: boolean }>(
      `/databases/${databaseId}/query`,
      { method: "POST", body: JSON.stringify(body) }
    );
    out.push(...res.results);
    cursor = res.has_more ? res.next_cursor ?? undefined : undefined;
  } while (cursor);
  return out;
}

export function createPage(databaseId: string, properties: Record<string, unknown>) {
  return n<NotionPage>("/pages", {
    method: "POST",
    body: JSON.stringify({ parent: { database_id: databaseId }, properties }),
  });
}

export function updatePage(pageId: string, properties: Record<string, unknown>) {
  return n<NotionPage>(`/pages/${pageId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties }),
  });
}

export function archivePage(pageId: string) {
  return n<NotionPage>(`/pages/${pageId}`, {
    method: "PATCH",
    body: JSON.stringify({ archived: true }),
  });
}

// ---- DB IDs ----

export const DB = {
  users: () => process.env.NOTION_USERS_DB_ID!,
  tasks: () => process.env.NOTION_TASKS_DB_ID!,
  events: () => process.env.NOTION_EVENTS_DB_ID!,
  files: () => process.env.NOTION_FILES_DB_ID!,
  directory: () => process.env.NOTION_DIRECTORY_DB_ID!,
};
