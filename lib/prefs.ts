// Per-device UI preferences. Theme/font are device-local so a user can have a
// different look on each machine without round-tripping to Notion.

export type ThemeChoice = "dark" | "light" | "system";
export type FontChoice = "aeronik" | "inter" | "system" | "mono" | "serif";

export interface Prefs {
  theme: ThemeChoice;
  font: FontChoice;
}

export const DEFAULT_PREFS: Prefs = {
  theme: "dark",
  font: "aeronik",
};

export const FONT_STACKS: Record<FontChoice, string> = {
  aeronik: '"Aeronik", "Inter", system-ui, sans-serif',
  inter:
    'Inter, ui-sans-serif, system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
  system:
    "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  mono: '"JetBrains Mono", ui-monospace, "Cascadia Code", "Fira Code", monospace',
  serif: 'Charter, "Iowan Old Style", "Apple Garamond", Georgia, serif',
};

export const FONT_OPTIONS: { id: FontChoice; label: string; sample: string }[] = [
  { id: "aeronik", label: "Aeronik (default)", sample: "Aa" },
  { id: "inter", label: "Inter", sample: "Aa" },
  { id: "system", label: "System UI", sample: "Aa" },
  { id: "mono", label: "JetBrains Mono", sample: "Aa" },
  { id: "serif", label: "Serif", sample: "Aa" },
];

const KEY = "founderos:prefs";

export function loadPrefs(): Prefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(p: Prefs) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* quota */
  }
}

export function resolveTheme(choice: ThemeChoice): "dark" | "light" {
  if (choice !== "system") return choice;
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}
