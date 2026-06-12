"use client";

import { useState } from "react";
import { Camera, Image as ImageIcon, GraduationCap, Cake } from "lucide-react";
import { useStore } from "@/lib/store";
import { GlassCard, Button, Textarea } from "@/components/ui/primitives";
import { MALAYSIAN_SCHOOLS } from "@/lib/schools";
import { levelFromXP } from "@/types";
import { reset } from "@/lib/storage";
import { bannerStyle } from "@/lib/banner";
import { MediaPickerModal } from "@/components/media-picker-modal";
import { RankBadge, rankFromLevel } from "@/components/rank-badge";

export default function ProfilePage() {
  const { state, updateSettings, resetXP } = useStore();
  const lvl = levelFromXP(state.xp);
  const completed = state.tasks.filter((t) => t.status === "Completed").length;
  const [pickerMode, setPickerMode] = useState<"avatar" | "banner" | null>(null);

  const name = state.settings.name || "Ian";
  const initial = name.charAt(0).toUpperCase();
  const rank = rankFromLevel(lvl.level);

  return (
    <div>
      <div className="mb-6 border-b border-line-subtle pb-6">
        <h1 className="text-2xl font-medium tracking-tight text-ink-primary sm:text-3xl">
          Profile
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-tertiary">
          Your identity, banner, and progress.
        </p>
      </div>

      <div className="grid gap-4">
        <GlassCard className="overflow-hidden">
          {/* Banner */}
          <div className="group relative h-52" style={bannerStyle(state.settings.bannerUrl)}>
            <button
              onClick={() => setPickerMode("banner")}
              className="absolute right-3 top-3 flex items-center gap-1.5 rounded-md bg-black/40 px-2.5 py-1.5 text-xs text-white opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-black/60"
            >
              <ImageIcon className="h-3.5 w-3.5" /> Edit banner
            </button>
          </div>

          <div className="px-6 pb-6">
            {/* Big avatar */}
            <div className="-mt-20 mb-4 flex items-end gap-5">
              <div className="group relative">
                <div className="grid h-40 w-40 place-items-center overflow-hidden rounded-full border-[5px] border-bg-elevated bg-gradient-to-br from-accent to-accent-glow text-5xl font-bold text-white shadow-xl">
                  {state.settings.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={state.settings.avatarUrl}
                      alt="Avatar"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initial
                  )}
                </div>
                <button
                  onClick={() => setPickerMode("avatar")}
                  className="absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-full border border-line bg-bg-elevated text-ink-secondary shadow-lg hover:text-ink-primary"
                  aria-label="Change profile picture"
                  title="Change profile picture"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>

              <div className="pb-2">
                <div className="text-2xl font-medium text-ink-primary">{name}</div>
                <div className="text-sm text-ink-tertiary">
                  {state.settings.email || "Add an email"}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-tertiary">
                  {state.settings.school && (
                    <span className="flex items-center gap-1">
                      <GraduationCap className="h-3 w-3 text-ink-muted" />
                      {state.settings.school}
                    </span>
                  )}
                  {state.settings.birthday && (
                    <span className="flex items-center gap-1">
                      <Cake className="h-3 w-3 text-ink-muted" />
                      {state.settings.birthday}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                  <RankBadge level={lvl.level} small />
                  <span>
                    {rank.title} · Lv {lvl.level}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Display name"
                value={state.settings.name}
                onChange={(v) => updateSettings({ name: v })}
              />
              <Field
                label="Email"
                value={state.settings.email ?? ""}
                onChange={(v) => updateSettings({ email: v })}
              />
              <Field
                label="Birthday"
                type="date"
                value={state.settings.birthday ?? ""}
                onChange={(v) => updateSettings({ birthday: v })}
              />
              <Field
                label="School / University"
                value={state.settings.school ?? ""}
                onChange={(v) => updateSettings({ school: v })}
                list="malaysian-schools"
              />
              <datalist id="malaysian-schools">
                {MALAYSIAN_SCHOOLS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>

            <div className="mt-3">
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                Note / Bio
              </label>
              <Textarea
                rows={3}
                value={state.settings.note ?? ""}
                onChange={(e) => updateSettings({ note: e.target.value })}
                placeholder="A short bio — what you're building, studying, or into."
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
            Progress
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <div className="font-mono text-[10px] uppercase text-ink-tertiary">Level</div>
              <div className="mt-1 text-xl font-medium text-ink-primary">{lvl.level}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-ink-tertiary">XP</div>
              <div className="mt-1 text-xl font-medium text-ink-primary">{state.xp}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-ink-tertiary">Tasks done</div>
              <div className="mt-1 text-xl font-medium text-ink-primary">{completed}</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-danger">
            Danger zone
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="danger"
              onClick={() => {
                if (confirm("Reset XP to zero?")) resetXP();
              }}
            >
              Reset XP
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (
                  confirm(
                    "Clear local image cache (avatar/banner/file uploads)? Notion data is unaffected."
                  )
                ) {
                  reset();
                  window.location.reload();
                }
              }}
            >
              Clear local cache
            </Button>
          </div>
        </GlassCard>
      </div>

      <MediaPickerModal
        open={pickerMode !== null}
        mode={pickerMode ?? "avatar"}
        initial={pickerMode === "avatar" ? state.settings.avatarUrl : state.settings.bannerUrl}
        onClose={() => setPickerMode(null)}
        onSave={(value) => {
          if (pickerMode === "avatar") updateSettings({ avatarUrl: value });
          else if (pickerMode === "banner") updateSettings({ bannerUrl: value });
        }}
      />
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  list,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  list?: string;
}) {
  return (
    <div>
      <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
        {label}
      </label>
      <input
        type={type}
        list={list}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
      />
    </div>
  );
}
