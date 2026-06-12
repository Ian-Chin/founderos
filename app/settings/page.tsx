"use client";

import { Moon, Sun, Monitor, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { GlassCard } from "@/components/ui/primitives";
import { usePrefs } from "@/components/theme-provider";
import {
  FONT_OPTIONS,
  FONT_STACKS,
  type FontChoice,
  type ThemeChoice,
} from "@/lib/prefs";

const THEMES: { id: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { id: "dark", label: "Dark", icon: Moon },
  { id: "light", label: "Light", icon: Sun },
  { id: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const { state, updateSettings } = useStore();
  const { prefs, setPrefs } = usePrefs();

  return (
    <div>
      <div className="mb-6 border-b border-line-subtle pb-6">
        <h1 className="text-2xl font-medium tracking-tight text-ink-primary sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-tertiary">
          Theme, typography, and dashboard preferences. Stored per-device.
        </p>
      </div>

      <div className="grid gap-4">
        <GlassCard className="p-5">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
            Theme
          </div>
          <div className="grid grid-cols-3 gap-2 sm:max-w-md">
            {THEMES.map((t) => {
              const Icon = t.icon;
              const active = prefs.theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setPrefs({ theme: t.id })}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 transition ${
                    active
                      ? "border-accent bg-accent/10 text-ink-primary"
                      : "border-line bg-bg-base/40 text-ink-secondary hover:border-ink-muted hover:text-ink-primary"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-xs">{t.label}</span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
            Font family
          </div>
          <div className="grid gap-2">
            {FONT_OPTIONS.map((f) => {
              const active = prefs.font === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setPrefs({ font: f.id })}
                  style={{ fontFamily: FONT_STACKS[f.id] }}
                  className={`flex items-center justify-between rounded-lg border px-4 py-3 transition ${
                    active
                      ? "border-accent bg-accent/10"
                      : "border-line bg-bg-base/40 hover:border-ink-muted"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-md border border-line text-base font-bold text-ink-primary">
                      {f.sample}
                    </span>
                    <div className="text-left">
                      <div className="text-sm text-ink-primary">{f.label}</div>
                      <div className="text-[11px] text-ink-tertiary">
                        The quick brown fox jumps over the lazy dog.
                      </div>
                    </div>
                  </div>
                  {active && <Check className="h-4 w-4 text-accent" />}
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
            Dashboard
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
      </div>
    </div>
  );
}
