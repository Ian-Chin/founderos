"use client";

import { useRef } from "react";
import { Camera, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { GlassCard, Button } from "@/components/ui/primitives";
import { levelFromXP } from "@/types";
import { reset } from "@/lib/storage";
import { BANNER_PRESETS, bannerStyle } from "@/lib/banner";

const MAX_BANNER_BYTES = 1 * 1024 * 1024;

export default function SettingsPage() {
  const { state, updateSettings, resetXP } = useStore();
  const lvl = levelFromXP(state.xp);
  const completed = state.tasks.filter((t) => t.status === "Completed").length;
  const bannerInputRef = useRef<HTMLInputElement>(null);

  function handleBannerUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (file.size > MAX_BANNER_BYTES) {
      alert("Banner image must be under 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateSettings({ bannerUrl: reader.result as string });
    reader.readAsDataURL(file);
    if (bannerInputRef.current) bannerInputRef.current.value = "";
  }

  return (
    <div>
      <div className="mb-6 border-b border-line-subtle pb-6">
        <h1 className="text-2xl font-medium tracking-tight text-ink-primary sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-tertiary">
          Profile, preferences, and danger zone.
        </p>
      </div>

      <div className="grid gap-4">
        <GlassCard className="overflow-hidden">
          {/* Banner preview */}
          <div className="group relative h-32" style={bannerStyle(state.settings.bannerUrl)}>
            <div className="absolute right-3 top-3 flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
              <button
                onClick={() => bannerInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded-md bg-black/40 px-2.5 py-1.5 text-xs text-white backdrop-blur transition hover:bg-black/60"
              >
                <Camera className="h-3.5 w-3.5" /> Upload banner
              </button>
              {state.settings.bannerUrl && (
                <button
                  onClick={() => updateSettings({ bannerUrl: undefined })}
                  className="grid h-7 w-7 place-items-center rounded-md bg-black/40 text-white backdrop-blur transition hover:bg-black/60"
                  aria-label="Remove custom banner"
                  title="Remove custom banner"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleBannerUpload(e.target.files)}
            />
          </div>

          <div className="p-5">
            <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
              Profile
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
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                Banner presets
              </label>
              <div className="flex flex-wrap gap-2">
                {Object.entries(BANNER_PRESETS).map(([key, css]) => {
                  const active = state.settings.bannerUrl === `gradient:${key}`;
                  return (
                    <button
                      key={key}
                      onClick={() => updateSettings({ bannerUrl: `gradient:${key}` })}
                      className={`h-9 w-16 rounded-md border transition ${
                        active
                          ? "border-accent ring-1 ring-accent/50"
                          : "border-line hover:border-ink-muted"
                      }`}
                      style={{ backgroundImage: css }}
                      aria-label={`${key} banner`}
                      title={key}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
            Preferences
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
              Start of week
            </label>
            <select
              value={state.settings.startOfWeek}
              onChange={(e) =>
                updateSettings({ startOfWeek: Number(e.target.value) as 0 | 1 })
              }
              className="w-full max-w-xs rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
            >
              <option value={1}>Monday</option>
              <option value={0}>Sunday</option>
            </select>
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
                if (confirm("Wipe ALL local data and reload?")) {
                  reset();
                  window.location.reload();
                }
              }}
            >
              Wipe all data
            </Button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
        {label}
      </label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
      />
    </div>
  );
}
