import { NextResponse } from "next/server";
import { DB, P, createPage, dateOf, queryAll, sel, text, title, updatePage, url } from "@/lib/notion";
import type { FriendStatus, Person } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function rowToPerson(r: Awaited<ReturnType<typeof queryAll>>[number]): Person {
  // School may be modelled as either a rich_text or a select column in Notion.
  const school = text(r.properties.School) || sel(r.properties.School) || undefined;
  return {
    id: r.id,
    name: title(r.properties.Name),
    school,
    birthday: dateOf(r.properties.Birthday),
    note: text(r.properties.Note) || undefined,
    avatarUrl: url(r.properties.AvatarUrl),
    bannerUrl: url(r.properties.BannerUrl),
    status: (sel(r.properties.Status) as FriendStatus) ?? "suggested",
  };
}

function personToProps(p: Partial<Omit<Person, "id">>) {
  const props: Record<string, unknown> = {};
  if (p.name !== undefined) props.Name = P.title(p.name);
  if (p.school !== undefined) props.School = P.text(p.school);
  if (p.birthday !== undefined) props.Birthday = P.date(p.birthday || null);
  if (p.note !== undefined) props.Note = P.text(p.note);
  if (p.avatarUrl !== undefined) props.AvatarUrl = P.url(p.avatarUrl || null);
  if (p.bannerUrl !== undefined) props.BannerUrl = P.url(p.bannerUrl || null);
  if (p.status !== undefined) props.Status = P.select(p.status);
  return props;
}

export async function GET() {
  try {
    // Directory is optional infra — if it isn't configured yet, return an
    // empty roster so the Friends page renders a setup hint instead of erroring.
    if (!process.env.NOTION_DIRECTORY_DB_ID) return NextResponse.json([]);
    const rows = await queryAll(DB.directory());
    return NextResponse.json(rows.map(rowToPerson));
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Omit<Person, "id">;
    const created = await createPage(DB.directory(), personToProps(body));
    return NextResponse.json(rowToPerson(created));
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { id: string; patch: Partial<Person> };
    await updatePage(body.id, personToProps(body.patch));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

function msg(e: unknown) {
  return e instanceof Error ? e.message : "unknown error";
}
