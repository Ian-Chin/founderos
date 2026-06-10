"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/page-header";
import {
  GlassCard,
  Button,
  Input,
  Badge,
  EmptyState,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import type { TaskStatus, WorkItem } from "@/types";
import { Briefcase, Plus, Trash2 } from "lucide-react";

const STATUS_TONE: Record<TaskStatus, "success" | "warn" | "danger"> = {
  Completed: "success",
  Pending: "warn",
  Blocked: "danger",
};

export default function WorkPage() {
  const { state, addWork, updateWork, removeWork } = useStore();
  const [title, setTitle] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [meetingNotes, setMeetingNotes] = useState("");

  function add() {
    if (!title.trim()) return;
    addWork({
      title: title.trim(),
      status: "Pending",
      followUp: followUp.trim() || undefined,
      meetingNotes: meetingNotes.trim() || undefined,
    });
    setTitle("");
    setFollowUp("");
    setMeetingNotes("");
  }

  const counts = state.work.reduce(
    (acc, w) => {
      acc[w.status]++;
      return acc;
    },
    { Completed: 0, Pending: 0, Blocked: 0 } as Record<TaskStatus, number>
  );

  return (
    <div>
      <PageHeader
        eyebrow="PART-TIME"
        title="Work"
        description="Track tasks, follow-ups, and meeting notes from your job."
      >
        <Badge tone="success">{counts.Completed} done</Badge>
        <Badge tone="warn">{counts.Pending} pending</Badge>
        <Badge tone="danger">{counts.Blocked} blocked</Badge>
      </PageHeader>

      <section className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <GlassCard className="p-6">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
            Log new task
          </div>
          <div className="space-y-3">
            <Input
              placeholder="Task title…"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add()}
            />
            <Input
              placeholder="Follow-up required (optional)"
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
            />
            <Textarea
              placeholder="Meeting notes…"
              rows={3}
              value={meetingNotes}
              onChange={(e) => setMeetingNotes(e.target.value)}
            />
            <Button variant="primary" onClick={add} className="w-full">
              <Plus className="h-3.5 w-3.5" /> Add task
            </Button>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
            Active queue
          </div>
          {state.work.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="h-6 w-6" />}
              title="Nothing on your plate"
              hint="Add a task to keep your work organized."
            />
          ) : (
            <ul className="space-y-2">
              {state.work.map((w) => (
                <WorkRow
                  key={w.id}
                  item={w}
                  onUpdate={(p) => updateWork(w.id, p)}
                  onRemove={() => removeWork(w.id)}
                />
              ))}
            </ul>
          )}
        </GlassCard>
      </section>
    </div>
  );
}

function WorkRow({
  item,
  onUpdate,
  onRemove,
}: {
  item: WorkItem;
  onUpdate: (p: Partial<WorkItem>) => void;
  onRemove: () => void;
}) {
  return (
    <li className="group rounded-lg border border-line-subtle bg-bg-elevated/40 p-3 transition hover:border-line">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-sm ${
                item.status === "Completed"
                  ? "text-ink-tertiary line-through"
                  : "text-ink-primary"
              }`}
            >
              {item.title}
            </span>
            <Badge tone={STATUS_TONE[item.status]}>{item.status}</Badge>
            {item.bossFollowUp && <Badge tone="accent">Boss FU</Badge>}
          </div>
          {item.followUp && (
            <div className="mt-1 text-xs text-ink-tertiary">
              ↪ follow-up: {item.followUp}
            </div>
          )}
          {item.meetingNotes && (
            <div className="mt-1 text-xs text-ink-muted line-clamp-2">
              {item.meetingNotes}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Select
            value={item.status}
            onChange={(e) =>
              onUpdate({ status: e.target.value as TaskStatus })
            }
            className="h-8 w-28 text-xs"
          >
            <option>Pending</option>
            <option>Completed</option>
            <option>Blocked</option>
          </Select>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="opacity-0 group-hover:opacity-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </li>
  );
}
