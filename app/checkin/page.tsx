"use client";

import { useStore } from "@/lib/store";
import { today, prettyDate } from "@/lib/date";
import { PageHeader } from "@/components/page-header";
import { GlassCard, Textarea, Badge } from "@/components/ui/primitives";
import { NotebookPen } from "lucide-react";

const FIELDS: {
  key: "movedForward" | "learned" | "avoiding" | "tomorrowMIT" | "notes";
  label: string;
  hint: string;
  rows?: number;
}[] = [
  {
    key: "movedForward",
    label: "What moved the business forward today?",
    hint: "One concrete action — not a feeling.",
    rows: 2,
  },
  {
    key: "learned",
    label: "What did I learn today?",
    hint: "A lesson, a customer insight, a mistake.",
    rows: 2,
  },
  {
    key: "avoiding",
    label: "What am I avoiding?",
    hint: "Name it. Half the battle.",
    rows: 2,
  },
  {
    key: "tomorrowMIT",
    label: "Tomorrow's most important task?",
    hint: "If you only ship one thing, this is it.",
    rows: 2,
  },
  {
    key: "notes",
    label: "Freeform notes",
    hint: "Anything else worth remembering.",
    rows: 4,
  },
];

export default function CheckinPage() {
  const { getDay, updateDay } = useStore();
  const td = today();
  const entry = getDay(td);

  return (
    <div>
      <PageHeader
        eyebrow="FOUNDER LOG"
        title="Daily Check-in"
        description="A two-minute ritual. Type plainly. No one else will read this."
      >
        <Badge tone="neutral">
          <NotebookPen className="h-3 w-3" /> {prettyDate(td)}
        </Badge>
      </PageHeader>

      <div className="grid gap-4">
        {FIELDS.map((f) => (
          <GlassCard key={f.key} className="p-5">
            <label className="mb-2 block">
              <span className="text-sm font-medium text-ink-primary">
                {f.label}
              </span>
              <span className="ml-2 text-xs text-ink-tertiary">{f.hint}</span>
            </label>
            <Textarea
              rows={f.rows ?? 2}
              placeholder="Type here…"
              value={(entry[f.key] as string) ?? ""}
              onChange={(e) => updateDay(td, { [f.key]: e.target.value } as any)}
            />
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
