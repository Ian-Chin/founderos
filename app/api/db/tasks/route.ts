import { NextResponse } from "next/server";
import { archivePage, createPage, DB, dateOf, num, P, queryAll, sel, text, title, updatePage } from "@/lib/notion";
import type { Priority, Task, TaskKind, TaskStatus } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function rowToTask(r: Awaited<ReturnType<typeof queryAll>>[number]): Task {
  const completed = dateOf(r.properties.CompletedAt);
  return {
    id: r.id,
    kind: (sel(r.properties.Kind) as TaskKind) ?? "todo",
    title: title(r.properties.Title),
    notes: text(r.properties.Notes) || undefined,
    dueDate: dateOf(r.properties.DueDate) ?? new Date().toISOString().slice(0, 10),
    start: num(r.properties.StartMin),
    end: num(r.properties.EndMin),
    status: (sel(r.properties.Status) as TaskStatus) ?? "Pending",
    priority: (sel(r.properties.Priority) as Priority) ?? "Medium",
    createdAt: Date.parse(r.created_time),
    completedAt: completed ? Date.parse(completed) : undefined,
  };
}

function taskToProps(t: Partial<Omit<Task, "id" | "createdAt">>) {
  const props: Record<string, unknown> = {};
  if (t.title !== undefined) props.Title = P.title(t.title);
  if (t.kind !== undefined) props.Kind = P.select(t.kind);
  if (t.status !== undefined) props.Status = P.select(t.status);
  if (t.priority !== undefined) props.Priority = P.select(t.priority);
  if (t.dueDate !== undefined) props.DueDate = P.date(t.dueDate);
  if (t.start !== undefined) props.StartMin = P.number(t.start);
  if (t.end !== undefined) props.EndMin = P.number(t.end);
  if (t.notes !== undefined) props.Notes = P.text(t.notes);
  if (t.completedAt !== undefined)
    props.CompletedAt = P.date(t.completedAt ? new Date(t.completedAt).toISOString() : null);
  return props;
}

export async function GET() {
  try {
    const rows = await queryAll(DB.tasks());
    return NextResponse.json(rows.map(rowToTask));
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Omit<Task, "id" | "createdAt">;
    const created = await createPage(DB.tasks(), taskToProps(body));
    return NextResponse.json(rowToTask(created));
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { id: string; patch: Partial<Task> };
    await updatePage(body.id, taskToProps(body.patch));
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
