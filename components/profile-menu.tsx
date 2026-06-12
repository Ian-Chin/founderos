"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Camera, LogOut, Settings as SettingsIcon, User } from "lucide-react";
import { useStore } from "@/lib/store";
import { bannerStyle } from "@/lib/banner";
import { MediaPickerModal } from "./media-picker-modal";

export function ProfileMenu() {
  const { state, updateSettings } = useStore();
  const [open, setOpen] = useState(false);
  const [pickerMode, setPickerMode] = useState<"avatar" | "banner" | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const name = state.settings.name || "Ian";
  const email = state.settings.email || "you@founderos.local";
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-accent to-accent-glow text-[11px] font-bold text-white shadow-[0_4px_12px_-4px_rgba(139,92,246,0.6)] hover:brightness-110"
        aria-label="Profile menu"
      >
        {state.settings.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={state.settings.avatarUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          initial
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-9 z-30 w-64 overflow-hidden rounded-lg border border-line bg-bg-elevated shadow-xl">
          {/* Custom banner */}
          <div className="group relative h-20" style={bannerStyle(state.settings.bannerUrl)}>
            <button
              onClick={() => setPickerMode("banner")}
              className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-md bg-black/40 text-white opacity-0 backdrop-blur transition hover:bg-black/60 group-hover:opacity-100"
              aria-label="Change banner"
              title="Change banner"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="relative border-b border-line-subtle px-3 pb-3">
            <button
              onClick={() => setPickerMode("avatar")}
              className="-mt-5 mb-2 grid h-10 w-10 place-items-center overflow-hidden rounded-full border-2 border-bg-elevated bg-gradient-to-br from-accent to-accent-glow text-sm font-bold text-white shadow-lg hover:brightness-110"
              aria-label="Change profile picture"
              title="Change profile picture"
            >
              {state.settings.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={state.settings.avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                initial
              )}
            </button>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-ink-primary">{name}</div>
              <div className="truncate text-[11px] text-ink-tertiary">{email}</div>
            </div>
          </div>

          <div className="p-1">
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-ink-secondary hover:bg-bg-hover hover:text-ink-primary"
            >
              <User className="h-3.5 w-3.5" /> Profile
            </Link>
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs text-ink-secondary hover:bg-bg-hover hover:text-ink-primary"
            >
              <SettingsIcon className="h-3.5 w-3.5" /> Settings
            </Link>
            <button
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-ink-secondary hover:bg-bg-hover hover:text-ink-primary"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      )}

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
