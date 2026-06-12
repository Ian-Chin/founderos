"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Users,
  Search,
  UserPlus,
  Check,
  X,
  GraduationCap,
  Cake,
  Sparkles,
  UserCheck,
  Mailbox,
} from "lucide-react";
import { Button, Badge, Input, Select, EmptyState } from "@/components/ui/primitives";
import { bannerStyle } from "@/lib/banner";
import { SEED_PEOPLE } from "@/lib/friends-data";
import type { FriendStatus, Person } from "@/types";

type Tab = "suggested" | "friends" | "incoming";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "suggested", label: "Suggested", icon: Sparkles },
  { id: "friends", label: "All friends", icon: UserCheck },
  { id: "incoming", label: "Requests", icon: Mailbox },
];

// When the directory falls back to the seed roster there's no Notion to write
// to, so connect/accept decisions are remembered on-device instead.
const SEED_STATUS_KEY = "founderos:friends:status";
function loadStatusOverrides(): Record<string, FriendStatus> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(SEED_STATUS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, FriendStatus>) : {};
  } catch {
    return {};
  }
}
function saveStatusOverride(id: string, status: FriendStatus) {
  if (typeof window === "undefined") return;
  try {
    const cur = loadStatusOverrides();
    cur[id] = status;
    localStorage.setItem(SEED_STATUS_KEY, JSON.stringify(cur));
  } catch {
    /* quota */
  }
}

export default function FriendsPage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [seedMode, setSeedMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("suggested");
  const [query, setQuery] = useState("");
  const [school, setSchool] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/db/directory", { cache: "no-store" });
        const data = (await res.json()) as Person[] | { error: string };
        if (!alive) return;
        if (Array.isArray(data) && data.length > 0) {
          setPeople(data);
        } else if (Array.isArray(data)) {
          // Directory not configured — show the demo roster with saved choices.
          const overrides = loadStatusOverrides();
          setSeedMode(true);
          setPeople(SEED_PEOPLE.map((p) => ({ ...p, status: overrides[p.id] ?? p.status })));
        } else {
          setError(data.error);
        }
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : "Failed to load directory");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Persist a status change, optimistically updating the local roster.
  async function setStatus(id: string, status: FriendStatus) {
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    if (seedMode) {
      saveStatusOverride(id, status);
      return;
    }
    try {
      await fetch("/api/db/directory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, patch: { status } }),
      });
    } catch {
      /* optimistic; a later refresh will reconcile */
    }
  }

  const schools = useMemo(
    () =>
      Array.from(new Set(people.map((p) => p.school).filter((s): s is string => !!s))).sort(
        (a, b) => a.localeCompare(b)
      ),
    [people]
  );

  const counts = useMemo(
    () => ({
      suggested: people.filter((p) => p.status === "suggested").length,
      friends: people.filter((p) => p.status === "friend").length,
      incoming: people.filter((p) => p.status === "incoming").length,
    }),
    [people]
  );

  const visible = useMemo(() => {
    const want: FriendStatus = tab === "friends" ? "friend" : tab === "incoming" ? "incoming" : "suggested";
    const q = query.trim().toLowerCase();
    return people
      .filter((p) => p.status === want)
      .filter((p) => !school || p.school === school)
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.school?.toLowerCase().includes(q) ?? false)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [people, tab, query, school]);

  return (
    <div className="space-y-6">
      <div className="border-b border-line-subtle pb-6">
        <h1 className="flex items-center gap-2 text-2xl font-medium tracking-tight text-ink-primary sm:text-3xl">
          <Users className="h-6 w-6 text-accent" /> Friends
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-tertiary">
          Connect with students across Malaysian colleges and universities.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          const count = counts[t.id];
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                active
                  ? "border-accent/40 bg-accent/10 text-ink-primary"
                  : "border-line bg-bg-elevated/50 text-ink-tertiary hover:text-ink-primary"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-accent" : "text-ink-muted"}`} />
              {t.label}
              {count > 0 && (
                <span
                  className={`rounded-full px-1.5 text-[10px] font-mono ${
                    t.id === "incoming" ? "bg-danger/20 text-danger" : "bg-bg-base text-ink-tertiary"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search + filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or school…"
            className="pl-9"
          />
        </div>
        <Select
          value={school}
          onChange={(e) => setSchool(e.target.value)}
          className="sm:w-72"
          aria-label="Filter by college / university"
        >
          <option value="">All colleges / universities</option>
          {schools.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      {/* Body */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-bg-elevated/50" />
          ))}
        </div>
      ) : error ? (
        <EmptyState icon={<X className="h-6 w-6" />} title="Couldn't load the directory" hint={error} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title={
            tab === "friends"
              ? "No friends yet"
              : tab === "incoming"
              ? "No pending requests"
              : "No suggestions match"
          }
          hint={
            tab === "suggested"
              ? "Try clearing the search or school filter."
              : tab === "friends"
              ? "Connect with people from the Suggested tab."
              : "When someone adds you, their request shows up here."
          }
        />
      ) : (
        <div className="space-y-3">
          {visible.map((p) => (
            <PersonRow key={p.id} person={p} onSetStatus={setStatus} />
          ))}
        </div>
      )}
    </div>
  );
}

function PersonRow({
  person,
  onSetStatus,
}: {
  person: Person;
  onSetStatus: (id: string, status: FriendStatus) => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line-subtle">
      {/* Banner fills the row, faded out toward the left so the content reads. */}
      <div className="absolute inset-0" style={bannerStyle(person.bannerUrl)} aria-hidden />
      <div
        className="absolute inset-0 bg-gradient-to-r from-bg-surface from-25% via-bg-surface/85 via-55% to-bg-surface/20"
        aria-hidden
      />

      <div className="relative flex items-center gap-4 p-4">
        <Avatar person={person} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-medium text-ink-primary">{person.name}</span>
            {person.status === "friend" && <Badge tone="success">Friend</Badge>}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-tertiary">
            {person.school && (
              <span className="flex min-w-0 items-center gap-1">
                <GraduationCap className="h-3 w-3 shrink-0 text-ink-muted" />
                <span className="truncate">{person.school}</span>
              </span>
            )}
            {person.birthday && (
              <span className="flex items-center gap-1">
                <Cake className="h-3 w-3 shrink-0 text-ink-muted" />
                {safeBirthday(person.birthday)}
              </span>
            )}
          </div>
          {person.note && (
            <p className="mt-1 line-clamp-2 max-w-xl text-xs leading-relaxed text-ink-secondary">
              {person.note}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {person.status === "suggested" && (
            <Button variant="primary" size="sm" onClick={() => onSetStatus(person.id, "friend")}>
              <UserPlus className="h-3.5 w-3.5" /> Connect
            </Button>
          )}
          {person.status === "incoming" && (
            <>
              <Button variant="primary" size="sm" onClick={() => onSetStatus(person.id, "friend")}>
                <Check className="h-3.5 w-3.5" /> Accept
              </Button>
              <Button size="sm" onClick={() => onSetStatus(person.id, "suggested")}>
                <X className="h-3.5 w-3.5" /> Decline
              </Button>
            </>
          )}
          {person.status === "friend" && (
            <Button size="sm" onClick={() => onSetStatus(person.id, "suggested")}>
              Remove
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Avatar({ person }: { person: Person }) {
  const [broken, setBroken] = useState(false);
  const initial = person.name.charAt(0).toUpperCase() || "?";
  const showImg = person.avatarUrl && !broken;
  return (
    <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-bg-surface bg-gradient-to-br from-accent to-accent-glow text-lg font-bold text-white shadow-lg">
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={person.avatarUrl}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        initial
      )}
    </div>
  );
}

function safeBirthday(iso: string): string {
  try {
    return format(new Date(iso + "T00:00"), "MMM d");
  } catch {
    return iso;
  }
}
