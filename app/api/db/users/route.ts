import { NextResponse } from "next/server";
import { DB, P, createPage, dateOf, email, num, queryAll, text, title, updatePage, url } from "@/lib/notion";
import type { Settings } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StoredUser = Settings & { id: string; xp: number };

// We treat the first row of the Users DB as the local user.
async function getOrCreate(): Promise<StoredUser> {
  const rows = await queryAll(DB.users());
  if (rows.length === 0) {
    const created = await createPage(DB.users(), {
      Name: P.title("Ian"),
      Email: P.email("iancjsheng@gmail.com"),
      StartOfWeek: P.number(1),
      XP: P.number(0),
    });
    return { id: created.id, name: "Ian", email: "iancjsheng@gmail.com", startOfWeek: 1, xp: 0 };
  }
  const r = rows[0];
  return {
    id: r.id,
    name: title(r.properties.Name) || "Ian",
    email: email(r.properties.Email),
    startOfWeek: (num(r.properties.StartOfWeek) === 0 ? 0 : 1),
    avatarUrl: url(r.properties.AvatarUrl),
    bannerUrl: url(r.properties.BannerUrl),
    birthday: dateOf(r.properties.Birthday),
    school: text(r.properties.School) || undefined,
    note: text(r.properties.Note) || undefined,
    xp: num(r.properties.XP) ?? 0,
  };
}

export async function GET() {
  try {
    return NextResponse.json(await getOrCreate());
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const patch = (await req.json()) as Partial<StoredUser>;
    const current = await getOrCreate();
    const props: Record<string, unknown> = {};
    if (patch.name !== undefined) props.Name = P.title(patch.name);
    if (patch.email !== undefined) props.Email = P.email(patch.email);
    if (patch.startOfWeek !== undefined) props.StartOfWeek = P.number(patch.startOfWeek);
    if (patch.xp !== undefined) props.XP = P.number(patch.xp);
    if (patch.birthday !== undefined) props.Birthday = P.date(patch.birthday || null);
    if (patch.school !== undefined) props.School = P.text(patch.school);
    if (patch.note !== undefined) props.Note = P.text(patch.note);
    // Notion URL fields cap ~2000 chars — only accept proper URLs, not data: URLs.
    if (patch.avatarUrl !== undefined)
      props.AvatarUrl = P.url(isStorable(patch.avatarUrl) ? patch.avatarUrl : null);
    if (patch.bannerUrl !== undefined)
      props.BannerUrl = P.url(isStorable(patch.bannerUrl) ? patch.bannerUrl : null);
    await updatePage(current.id, props);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

function isStorable(v?: string | null): v is string {
  if (!v) return false;
  // Only URLs that fit in a Notion URL field (~2000 chars) and aren't data URLs.
  return !v.startsWith("data:") && v.length < 1900;
}

function msg(e: unknown) {
  return e instanceof Error ? e.message : "unknown error";
}
