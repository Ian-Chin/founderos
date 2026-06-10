export type ISODate = string; // YYYY-MM-DD

export type StartupAction =
  | "Feature shipped"
  | "Client contacted"
  | "Proposal sent"
  | "Contributor managed"
  | "Research completed"
  | "Marketing completed"
  | "Other";

export type WorkoutType =
  | "Gym"
  | "Home Workout"
  | "Badminton"
  | "Walk"
  | "Run"
  | "Sports"
  | "None";

export type TaskStatus = "Completed" | "Pending" | "Blocked";
export type Priority = "Low" | "Medium" | "High" | "Critical";
export type SchoolKind = "Assignment" | "Presentation" | "Project" | "Exam";
export type ReelsBucket = "0-30" | "30-60" | "1-2" | "2+";

export interface DailyEntry {
  date: ISODate;
  // Health
  sleepTime?: string; // "23:30"
  wakeTime?: string;  // "07:00"
  hoursSlept?: number;
  sleepBeforeTarget: boolean;
  workout: WorkoutType;
  hydration: boolean;
  mood?: 1 | 2 | 3 | 4 | 5;
  // School / Work / Startup
  schoolTaskDone: boolean;
  workTaskDone: boolean;
  startupActions: StartupAction[];
  // Discipline
  noPhoneInBed: boolean;
  // Anti-dopamine
  phoneInBed: boolean;
  reels: ReelsBucket | null;
  gamingMinutes: number;
  // Check-in
  movedForward?: string;
  learned?: string;
  avoiding?: string;
  tomorrowMIT?: string;
  notes?: string;
}

export interface WorkItem {
  id: string;
  title: string;
  status: TaskStatus;
  followUp?: string;
  bossFollowUp?: boolean;
  meetingNotes?: string;
  createdAt: number;
}

export interface SchoolItem {
  id: string;
  title: string;
  kind: SchoolKind;
  priority: Priority;
  dueDate: ISODate;
  status: TaskStatus;
  createdAt: number;
}

export interface Settings {
  name: string;
  startupName: string;
  sleepTargetTime: string; // "23:30"
  hydrationTargetMl: number;
  reducedMotion: boolean;
}

export interface AppState {
  settings: Settings;
  daily: Record<ISODate, DailyEntry>;
  work: WorkItem[];
  school: SchoolItem[];
  version: 1;
}
