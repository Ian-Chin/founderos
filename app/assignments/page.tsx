"use client";

import { useMemo, useRef, useState } from "react";
import {
  ChevronRight,
  Download,
  File as FileIcon,
  FileText,
  Folder,
  FolderPlus,
  Home,
  Image as ImageIcon,
  ListTodo,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { useStore } from "@/lib/store";
import { TaskList } from "@/components/task-list";
import { Button, EmptyState, GlassCard } from "@/components/ui/primitives";
import type { FileNode } from "@/types";

// localStorage budget — keep individual uploads small.
const MAX_UPLOAD_BYTES = 1.5 * 1024 * 1024;

function formatSize(bytes?: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileGlyph(node: FileNode) {
  if (node.type === "folder") return <Folder className="h-5 w-5 text-accent" />;
  if (node.mimeType?.startsWith("image/")) return <ImageIcon className="h-5 w-5 text-success" />;
  if (node.dataUrl) return <FileIcon className="h-5 w-5 text-warn" />;
  return <FileText className="h-5 w-5 text-ink-tertiary" />;
}

export default function AssignmentsPage() {
  const { state, addFile, updateFile, removeFile } = useStore();
  const [tab, setTab] = useState<"files" | "tasks">("files");
  const [cwd, setCwd] = useState<string | null>(null); // current folder id, null = root
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [openFile, setOpenFile] = useState<FileNode | null>(null);
  const [creating, setCreating] = useState<"folder" | "file" | null>(null);
  const [createName, setCreateName] = useState("");
  const uploadRef = useRef<HTMLInputElement>(null);

  const byParent = useMemo(() => {
    const map = new Map<string | null, FileNode[]>();
    for (const f of state.files) {
      const arr = map.get(f.parentId) ?? [];
      arr.push(f);
      map.set(f.parentId, arr);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) =>
        a.type !== b.type ? (a.type === "folder" ? -1 : 1) : a.name.localeCompare(b.name)
      );
    }
    return map;
  }, [state.files]);

  const items = byParent.get(cwd) ?? [];

  // Breadcrumb trail from root to cwd.
  const trail = useMemo(() => {
    const nodes: FileNode[] = [];
    let cur = cwd ? state.files.find((f) => f.id === cwd) : undefined;
    while (cur) {
      nodes.unshift(cur);
      cur = cur.parentId ? state.files.find((f) => f.id === cur!.parentId) : undefined;
    }
    return nodes;
  }, [cwd, state.files]);

  function commitCreate() {
    const name = createName.trim();
    if (!name || !creating) return;
    addFile({
      parentId: cwd,
      type: creating,
      name,
      content: creating === "file" ? "" : undefined,
    });
    setCreating(null);
    setCreateName("");
  }

  function commitRename(node: FileNode) {
    const name = renameValue.trim();
    if (name && name !== node.name) updateFile(node.id, { name });
    setRenamingId(null);
  }

  function handleDelete(node: FileNode) {
    const children = byParent.get(node.id)?.length ?? 0;
    const msg =
      node.type === "folder"
        ? `Delete folder "${node.name}"${children ? ` and its ${children}+ items` : ""}?`
        : `Delete "${node.name}"?`;
    if (confirm(msg)) removeFile(node.id);
  }

  function handleUpload(fileList: FileList | null) {
    if (!fileList) return;
    for (const file of Array.from(fileList)) {
      if (file.size > MAX_UPLOAD_BYTES) {
        alert(`"${file.name}" is over ${formatSize(MAX_UPLOAD_BYTES)} — too big for local storage.`);
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        addFile({
          parentId: cwd,
          type: "file",
          name: file.name,
          dataUrl: reader.result as string,
          mimeType: file.type || "application/octet-stream",
          size: file.size,
        });
      };
      reader.readAsDataURL(file);
    }
    if (uploadRef.current) uploadRef.current.value = "";
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line-subtle pb-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-ink-primary sm:text-3xl">
            Assignments
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-tertiary">
            Course folders, files, and deadlines — all in one drive.
          </p>
        </div>
        <div className="flex rounded-lg border border-line bg-bg-elevated/60 p-0.5">
          {(
            [
              { id: "files", label: "Files", icon: Folder },
              { id: "tasks", label: "Tasks", icon: ListTodo },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                tab === t.id
                  ? "bg-bg-hover text-ink-primary"
                  : "text-ink-tertiary hover:text-ink-secondary"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "tasks" ? (
        <TaskList
          embedded
          kind="assignment"
          title="Assignments"
          description="Coursework, deadlines, exams. Due dates matter."
        />
      ) : (
        <>
          {/* Breadcrumbs + actions */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <nav className="flex items-center gap-1 text-sm">
              <button
                onClick={() => setCwd(null)}
                className={`flex items-center gap-1.5 rounded-md px-2 py-1 transition ${
                  cwd === null
                    ? "text-ink-primary"
                    : "text-ink-tertiary hover:bg-bg-hover hover:text-ink-primary"
                }`}
              >
                <Home className="h-3.5 w-3.5" /> Drive
              </button>
              {trail.map((node) => (
                <span key={node.id} className="flex items-center gap-1">
                  <ChevronRight className="h-3.5 w-3.5 text-ink-muted" />
                  <button
                    onClick={() => setCwd(node.id)}
                    className={`rounded-md px-2 py-1 transition ${
                      node.id === cwd
                        ? "text-ink-primary"
                        : "text-ink-tertiary hover:bg-bg-hover hover:text-ink-primary"
                    }`}
                  >
                    {node.name}
                  </button>
                </span>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => { setCreating("folder"); setCreateName(""); }}>
                <FolderPlus className="h-3.5 w-3.5" /> New folder
              </Button>
              <Button size="sm" onClick={() => { setCreating("file"); setCreateName(""); }}>
                <Plus className="h-3.5 w-3.5" /> New file
              </Button>
              <Button size="sm" variant="primary" onClick={() => uploadRef.current?.click()}>
                <Upload className="h-3.5 w-3.5" /> Upload
              </Button>
              <input
                ref={uploadRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => handleUpload(e.target.files)}
              />
            </div>
          </div>

          {/* Inline create row */}
          {creating && (
            <GlassCard className="mb-3 flex items-center gap-3 p-3">
              {creating === "folder" ? (
                <Folder className="h-5 w-5 shrink-0 text-accent" />
              ) : (
                <FileText className="h-5 w-5 shrink-0 text-ink-tertiary" />
              )}
              <input
                autoFocus
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitCreate();
                  if (e.key === "Escape") setCreating(null);
                }}
                placeholder={creating === "folder" ? "Folder name" : "File name (e.g. notes.md)"}
                className="flex-1 rounded-md border border-line bg-bg-base px-3 py-1.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
              />
              <Button size="sm" variant="primary" onClick={commitCreate} disabled={!createName.trim()}>
                Create
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setCreating(null)}>
                Cancel
              </Button>
            </GlassCard>
          )}

          {items.length === 0 && !creating ? (
            <EmptyState
              icon={<Folder className="h-8 w-8" />}
              title="This folder is empty"
              hint="Create a folder, a file, or upload something."
              action={
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => { setCreating("folder"); setCreateName(""); }}>
                    <FolderPlus className="h-3.5 w-3.5" /> New folder
                  </Button>
                  <Button size="sm" variant="primary" onClick={() => uploadRef.current?.click()}>
                    <Upload className="h-3.5 w-3.5" /> Upload
                  </Button>
                </div>
              }
            />
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((node) => (
                <GlassCard
                  key={node.id}
                  className="group flex items-center gap-3 p-3 transition hover:border-ink-muted"
                >
                  <div className="shrink-0">{fileGlyph(node)}</div>

                  {renamingId === node.id ? (
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onBlur={() => commitRename(node)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename(node);
                        if (e.key === "Escape") setRenamingId(null);
                      }}
                      className="min-w-0 flex-1 rounded-md border border-accent/60 bg-bg-base px-2 py-1 text-sm text-ink-primary focus:outline-none"
                    />
                  ) : (
                    <button
                      onClick={() =>
                        node.type === "folder" ? setCwd(node.id) : setOpenFile(node)
                      }
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-sm text-ink-primary">{node.name}</div>
                      <div className="mt-0.5 text-[11px] text-ink-tertiary">
                        {node.type === "folder"
                          ? `${byParent.get(node.id)?.length ?? 0} items`
                          : node.size
                          ? formatSize(node.size)
                          : `edited ${format(node.updatedAt, "MMM d")}`}
                      </div>
                    </button>
                  )}

                  <div className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100">
                    <button
                      onClick={() => {
                        setRenamingId(node.id);
                        setRenameValue(node.name);
                      }}
                      className="grid h-7 w-7 place-items-center rounded-md text-ink-muted hover:bg-bg-hover hover:text-ink-primary"
                      aria-label="Rename"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(node)}
                      className="grid h-7 w-7 place-items-center rounded-md text-ink-muted hover:bg-bg-hover hover:text-danger"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </>
      )}

      {openFile && (
        <FileViewer
          node={state.files.find((f) => f.id === openFile.id) ?? openFile}
          onClose={() => setOpenFile(null)}
          onSave={(content) => updateFile(openFile.id, { content })}
          onDelete={() => {
            removeFile(openFile.id);
            setOpenFile(null);
          }}
        />
      )}
    </div>
  );
}

function FileViewer({
  node,
  onClose,
  onSave,
  onDelete,
}: {
  node: FileNode;
  onClose: () => void;
  onSave: (content: string) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState(node.content ?? "");
  const isUpload = !!node.dataUrl;
  const isImage = isUpload && node.mimeType?.startsWith("image/");
  const dirty = !isUpload && draft !== (node.content ?? "");

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-line bg-bg-elevated shadow-2xl">
        <div className="flex items-center justify-between border-b border-line-subtle px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {fileGlyph(node)}
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-ink-primary">{node.name}</div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                {isUpload ? `${node.mimeType} · ${formatSize(node.size)}` : "Text file"}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-ink-tertiary hover:text-ink-primary" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-4">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={node.dataUrl} alt={node.name} className="mx-auto max-h-[55vh] rounded-lg" />
          ) : isUpload ? (
            <div className="grid place-items-center gap-3 py-10 text-center">
              <FileIcon className="h-10 w-10 text-ink-muted" />
              <div className="text-sm text-ink-secondary">No inline preview for this type.</div>
            </div>
          ) : (
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={14}
              placeholder="Start writing…"
              className="w-full resize-none rounded-lg border border-line bg-bg-base px-3 py-2 font-mono text-xs leading-relaxed text-ink-primary placeholder:text-ink-muted focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
            />
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line-subtle px-4 py-3">
          <button onClick={onDelete} className="text-xs text-danger hover:underline">
            Delete
          </button>
          <div className="flex gap-2">
            {isUpload && (
              <a href={node.dataUrl} download={node.name}>
                <Button size="sm">
                  <Download className="h-3.5 w-3.5" /> Download
                </Button>
              </a>
            )}
            <Button size="sm" variant="ghost" onClick={onClose}>
              Close
            </Button>
            {!isUpload && (
              <Button size="sm" variant="primary" disabled={!dirty} onClick={() => onSave(draft)}>
                Save
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
