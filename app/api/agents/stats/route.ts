import { NextResponse } from "next/server";
import type { Task } from "@/types";

export const runtime = "nodejs";

type Flag = {
  agent: "Tasks" | "Overdue" | "Today" | "Workload";
  severity: "info" | "warn" | "danger";
  message: string;
};

function computeFlags(tasks: Task[]): Flag[] {
  const flags: Flag[] = [];
  const todayISO = new Date().toISOString().slice(0, 10);

  const overdue = tasks.filter((t) => t.status !== "Completed" && t.dueDate < todayISO);
  const blocked = tasks.filter((t) => t.status === "Blocked");
  const today = tasks.filter((t) => t.dueDate === todayISO && t.status !== "Completed");
  const criticalOpen = tasks.filter(
    (t) => t.priority === "Critical" && t.status !== "Completed"
  );

  if (overdue.length) {
    flags.push({
      agent: "Overdue",
      severity: "danger",
      message: `${overdue.length} overdue task${overdue.length === 1 ? "" : "s"}`,
    });
  }
  if (blocked.length) {
    flags.push({
      agent: "Tasks",
      severity: "warn",
      message: `${blocked.length} blocked task${blocked.length === 1 ? "" : "s"}`,
    });
  }
  if (today.length === 0) {
    flags.push({
      agent: "Today",
      severity: "info",
      message: "Nothing scheduled today",
    });
  } else if (today.length > 8) {
    flags.push({
      agent: "Workload",
      severity: "warn",
      message: `${today.length} tasks today — too many`,
    });
  }
  if (criticalOpen.length) {
    flags.push({
      agent: "Tasks",
      severity: "danger",
      message: `${criticalOpen.length} critical task${criticalOpen.length === 1 ? "" : "s"} open`,
    });
  }
  return flags;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const tasks: Task[] = body.tasks ?? [];
  return NextResponse.json({ flags: computeFlags(tasks) });
}
