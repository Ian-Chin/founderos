import type { CSSProperties } from "react";

// Preset banner gradients, stored as "gradient:<key>" in settings.bannerUrl.
export const BANNER_PRESETS: Record<string, string> = {
  violet: "linear-gradient(120deg, #2e1065 0%, #7c3aed 55%, #c4b5fd 120%)",
  ember: "linear-gradient(120deg, #431407 0%, #ea580c 60%, #fcd34d 120%)",
  ocean: "linear-gradient(120deg, #082f49 0%, #0284c7 60%, #67e8f9 120%)",
  forest: "linear-gradient(120deg, #052e16 0%, #16a34a 65%, #bef264 130%)",
  mono: "linear-gradient(120deg, #18181b 0%, #3f3f46 60%, #a1a1aa 130%)",
};

export const DEFAULT_BANNER = "gradient:violet";

export function bannerStyle(bannerUrl?: string): CSSProperties {
  const value = bannerUrl || DEFAULT_BANNER;
  if (value.startsWith("gradient:")) {
    const key = value.slice("gradient:".length);
    return { backgroundImage: BANNER_PRESETS[key] ?? BANNER_PRESETS.violet };
  }
  return {
    backgroundImage: `url(${value})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}
