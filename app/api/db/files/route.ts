import { NextResponse } from "next/server";
import { archivePage, createPage, DB, num, P, queryAll, sel, text, title, updatePage } from "@/lib/notion";
import type { FileNode, FileNodeType } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function rowToFile(r: Awaited<ReturnType<typeof queryAll>>[number]): FileNode {
  return {
    id: r.id,
    parentId: text(r.properties.ParentId) || null,
    type: (sel(r.properties.Type) as FileNodeType) ?? "file",
    name: title(r.properties.Name),
    content: text(r.properties.Content) || undefined,
    mimeType: text(r.properties.MimeType) || undefined,
    size: num(r.properties.Size),
    createdAt: Date.parse(r.created_time),
    updatedAt: Date.parse(r.last_edited_time),
  };
}

function fileToProps(f: Partial<Omit<FileNode, "id" | "createdAt" | "updatedAt">>) {
  const props: Record<string, unknown> = {};
  if (f.name !== undefined) props.Name = P.title(f.name);
  if (f.type !== undefined) props.Type = P.select(f.type);
  if (f.parentId !== undefined) props.ParentId = P.text(f.parentId ?? "");
  if (f.content !== undefined) props.Content = P.text(f.content);
  if (f.mimeType !== undefined) props.MimeType = P.text(f.mimeType);
  if (f.size !== undefined) props.Size = P.number(f.size);
  return props;
}

export async function GET() {
  try {
    const rows = await queryAll(DB.files());
    return NextResponse.json(rows.map(rowToFile));
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Omit<FileNode, "id" | "createdAt" | "updatedAt">;
    const created = await createPage(DB.files(), fileToProps(body));
    return NextResponse.json(rowToFile(created));
  } catch (e) {
    return NextResponse.json({ error: msg(e) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { id: string; patch: Partial<FileNode> };
    await updatePage(body.id, fileToProps(body.patch));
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
