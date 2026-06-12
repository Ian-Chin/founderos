"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_PREFS,
  FONT_STACKS,
  loadPrefs,
  Prefs,
  resolveTheme,
  savePrefs,
} from "@/lib/prefs";

interface Ctx {
  prefs: Prefs;
  setPrefs: (next: Partial<Prefs>) => void;
}

const PrefsCtx = createContext<Ctx | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setLocal] = useState<Prefs>(DEFAULT_PREFS);

  // Hydrate once on mount; the server-rendered HTML keeps the dark default.
  useEffect(() => {
    setLocal(loadPrefs());
  }, []);

  // Apply prefs to <html> + body whenever they change.
  useEffect(() => {
    const html = document.documentElement;
    const theme = resolveTheme(prefs.theme);
    html.classList.toggle("light", theme === "light");
    html.classList.toggle("dark", theme === "dark");
    document.body.style.fontFamily = FONT_STACKS[prefs.font];
    // Keep CSS var in sync for components that read --font-sans directly.
    html.style.setProperty("--font-sans", FONT_STACKS[prefs.font]);
  }, [prefs]);

  // React to OS theme changes when user picked "system".
  useEffect(() => {
    if (prefs.theme !== "system" || typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      document.documentElement.classList.toggle("light", mq.matches);
      document.documentElement.classList.toggle("dark", !mq.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [prefs.theme]);

  const setPrefs = useCallback((patch: Partial<Prefs>) => {
    setLocal((p) => {
      const next = { ...p, ...patch };
      savePrefs(next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ prefs, setPrefs }), [prefs, setPrefs]);
  return <PrefsCtx.Provider value={value}>{children}</PrefsCtx.Provider>;
}

export function usePrefs() {
  const v = useContext(PrefsCtx);
  if (!v) throw new Error("usePrefs must be used inside ThemeProvider");
  return v;
}
