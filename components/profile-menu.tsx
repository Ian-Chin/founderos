"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Camera, LogOut, Settings as SettingsIcon, User } from "lucide-react";
import { useStore } from "@/lib/store";
import { bannerStyle } from "@/lib/banner";

// Banner images live in localStorage — keep them small.
const MAX_BANNER_BYTES = 1 * 1024 * 1024;

export function ProfileMenu() {
  const { state, updateSettings } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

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
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-glow text-[11px] font-bold text-white shadow-[0_4px_12px_-4px_rgba(139,92,246,0.6)] hover:brightness-110"
        aria-label="Profile menu"
      >
        {initial}
      </button>

      {open && (
        <div className="absolute right-0 top-9 z-30 w-64 overflow-hidden rounded-lg border border-line bg-bg-elevated shadow-xl">
          {/* Custom banner */}
          <div className="group relative h-20" style={bannerStyle(state.settings.bannerUrl)}>
            <button
              onClick={() => bannerInputRef.current?.click()}
              className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-md bg-black/40 text-white opacity-0 backdrop-blur transition hover:bg-black/60 group-hover:opacity-100"
              aria-label="Change banner"
              title="Change banner"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleBannerUpload(e.target.files)}
            />
          </div>

          <div className="relative border-b border-line-subtle px-3 pb-3">
            <div className="-mt-5 mb-2 grid h-10 w-10 place-items-center rounded-full border-2 border-bg-elevated bg-gradient-to-br from-accent to-accent-glow text-sm font-bold text-white shadow-lg">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-ink-primary">{name}</div>
              <div className="truncate text-[11px] text-ink-tertiary">{email}</div>
            </div>
          </div>

          <div className="p-1">
            <Link
              href="/settings"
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
    </div>
  );
}
