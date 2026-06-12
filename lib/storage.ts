// Local-only persistence for things that can't live in Notion:
// avatar/banner data URLs and uploaded file binaries (data URLs > 2000 chars).
// The source of truth for everything else is Notion.

import type { Task } from "@/types";

const MEDIA_KEY = "founderos:media";
const FILE_DATA_KEY = "founderos:filedata";

export function reset() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(MEDIA_KEY);
  localStorage.removeItem(FILE_DATA_KEY);
}

// File dataUrl side-channel: { [notionFileId]: dataUrl }.
export function readFileData(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(FILE_DATA_KEY) || "{}");
  } catch {
    return {};
  }
}
export function writeFileData(id: string, dataUrl: string) {
  if (typeof window === "undefined") return;
  const all = readFileData();
  all[id] = dataUrl;
  try {
    localStorage.setItem(FILE_DATA_KEY, JSON.stringify(all));
  } catch {
    /* quota */
  }
}
export function deleteFileData(id: string) {
  if (typeof window === "undefined") return;
  const all = readFileData();
  delete all[id];
  try {
    localStorage.setItem(FILE_DATA_KEY, JSON.stringify(all));
  } catch {
    /* quota */
  }
}

export function emptyTask(kind: Task["kind"], dueDate: string): Omit<Task, "id" | "createdAt"> {
  return {
    kind,
    title: "",
    dueDate,
    status: "Pending",
    priority: "Medium",
  };
}
