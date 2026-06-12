export type ISODate = string; // YYYY-MM-DD

export type TaskKind = "todo" | "work" | "assignment";
export type TaskStatus = "Pending" | "Completed" | "Blocked";
export type Priority = "Low" | "Medium" | "High" | "Critical";

export interface Task {
  id: string;
  kind: TaskKind;
  title: string;
  notes?: string;
  dueDate: ISODate;
  /** Optional scheduled time, minutes from midnight. Unset = unscheduled (defaults to 9:00 on the calendar). */
  start?: number;
  end?: number;
  status: TaskStatus;
  priority: Priority;
  createdAt: number;
  completedAt?: number;
}

export interface Settings {
  name: string;
  email?: string;
  avatarUrl?: string;
  /** Custom profile banner: a data URL, image URL, or `gradient:<css>` preset. */
  bannerUrl?: string;
  startOfWeek: 0 | 1;
  /** Date of birth (YYYY-MM-DD). */
  birthday?: ISODate;
  /** College / university the user attends. */
  school?: string;
  /** Short bio / note shown on the profile. */
  note?: string;
}

export type FriendStatus = "suggested" | "incoming" | "friend";

/** A person in the directory you can connect with. Sourced from the Notion Directory DB. */
export interface Person {
  id: string;
  name: string;
  school?: string;
  birthday?: ISODate;
  /** Short bio / note. */
  note?: string;
  avatarUrl?: string;
  /** Profile banner: an image URL or `gradient:<preset>`. Shown behind the row. */
  bannerUrl?: string;
  status: FriendStatus;
}

export type FileNodeType = "folder" | "file";

export interface FileNode {
  id: string;
  parentId: string | null; // null = root of Assignments drive
  type: FileNodeType;
  name: string;
  /** Editable text content for files created in-app. */
  content?: string;
  /** Data URL for uploaded binary files. */
  dataUrl?: string;
  mimeType?: string;
  size?: number; // bytes, for uploads
  createdAt: number;
  updatedAt: number;
}

export type EventColor = "accent" | "success" | "warn" | "danger";

export interface CalendarEvent {
  id: string;
  title: string;
  date: ISODate;
  /** Minutes from midnight. */
  start: number;
  end: number;
  color: EventColor;
  notes?: string;
  createdAt: number;
}

export interface AppState {
  settings: Settings;
  tasks: Task[];
  files: FileNode[];
  events: CalendarEvent[];
  xp: number;
  /**
   * Days (YYYY-MM-DD) on which at least one task was completed. Persisted
   * independently of the task list so deleting a completed task never erases
   * the streak it earned.
   */
  activeDays: string[];
  version: 3;
}

export const XP_PER_PRIORITY: Record<Priority, number> = {
  Low: 5,
  Medium: 10,
  High: 20,
  Critical: 40,
};

export function levelFromXP(xp: number): { level: number; current: number; needed: number } {
  // Level n needs n*100 XP to reach. Cumulative.
  let level = 1;
  let remaining = xp;
  while (remaining >= level * 100) {
    remaining -= level * 100;
    level++;
  }
  return { level, current: remaining, needed: level * 100 };
}
