import { NextResponse } from "next/server";
import { archivePage, createPage, DB, dateOf, num, P, queryAll, sel, text, title, updatePage } from "@/lib/notion";
import type { CalendarEvent, EventColor } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function rowToEvent(r: Awaited<ReturnType<typeof queryAll>>[number]): CalendarEvent {
  return {
    id: r.id,
    title: title(r.properties.Title),
    date: dateOf(r.properties.Date) ?? new Date().toISOString().slice(0, 10),
    start: num(r.properties.StartMin) ?? 9 * 60,
    end: num(r.properties.EndMin) ?? 10 * 60,
    color: (sel(r.properties.Color) as EventColor) ?? "accent",
    notes: text(r.properties.Notes) || undefined,
    createdAt: Date.parse(r.created_time),
  };
}

function eventToProps(e: Partial<Omit<CalendarEvent, "id" | "createdAt">>) {
  const props: Record<string, unknown> = {};
  if (e.title !== undefined) props.Title = P.title(e.title);
  if (e.date !== undefined) props.Date = P.date(e.date);
  if (e.start !== undefined) props.StartMin = P.number(e.start);
  if (e.end !== undefined) props.EndMin = P.number(e.end);
  if (e.color !== undefined) props.Color = P.select(e.color);
  if (e.notes !== undefined) props.Notes = P.text(e.notes);
  return props;
}

export async function GET() {
  try {
    const rows = await queryAll(DB.events());
    return NextResponse.json(rows.map(rowToEvent));
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Omit<CalendarEvent, "id" | "createdAt">;
    const created = await createPage(DB.events(), eventToProps(body));
    return NextResponse.json(rowToEvent(created));
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { id: string; patch: Partial<CalendarEvent> };
    await updatePage(body.id, eventToProps(body.patch));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = (await req.json()) as { id: string };
    await archivePage(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

function msg(e: unknown) {
  return e instanceof Error ? e.message : "unknown error";
}
