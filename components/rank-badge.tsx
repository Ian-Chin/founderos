"use client";

export type RankTier = {
  id: string;
  title: string;
  min: number;
  max: number;
  shape: "circle" | "hex" | "star" | "diamond";
  /** Tailwind class for the badge gradient. */
  tone: string;
  /** Outline color (hex) — used by SVG stroke. */
  stroke: string;
};

export const RANK_TIERS: RankTier[] = [
  {
    id: "rookie",
    title: "Rookie",
    min: 1,
    max: 10,
    shape: "circle",
    tone: "from-amber-700 to-amber-500",
    stroke: "#f59e0b",
  },
  {
    id: "adept",
    title: "Adept",
    min: 11,
    max: 20,
    shape: "hex",
    tone: "from-zinc-500 to-zinc-300",
    stroke: "#d4d4d8",
  },
  {
    id: "master",
    title: "Master",
    min: 21,
    max: 30,
    shape: "star",
    tone: "from-yellow-500 to-yellow-300",
    stroke: "#facc15",
  },
  {
    id: "legend",
    title: "Legend",
    min: 31,
    max: Infinity,
    shape: "diamond",
    tone: "from-accent to-accent-glow",
    stroke: "#8b5cf6",
  },
];

export function rankFromLevel(level: number): RankTier {
  return RANK_TIERS.find((t) => level >= t.min && level <= t.max) ?? RANK_TIERS[0];
}

interface Props {
  level: number;
  small?: boolean;
}

export function RankBadge({ level, small }: Props) {
  const tier = rankFromLevel(level);
  const size = small ? 28 : 52;
  const stroke = small ? 1.5 : 2;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} className="absolute inset-0">
        <defs>
          <linearGradient id={`grad-${tier.id}-${small ? "s" : "l"}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={tier.stroke} stopOpacity="0.9" />
            <stop offset="100%" stopColor={tier.stroke} stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <ShapePath shape={tier.shape} fill={`url(#grad-${tier.id}-${small ? "s" : "l"})`} stroke={tier.stroke} strokeWidth={stroke} />
      </svg>
      <div
        className="absolute inset-0 grid place-items-center font-mono font-bold text-white"
        style={{ fontSize: small ? 10 : 16, textShadow: "0 1px 2px rgba(0,0,0,0.6)" }}
      >
        {level}
      </div>
    </div>
  );
}

function ShapePath({
  shape,
  fill,
  stroke,
  strokeWidth,
}: {
  shape: RankTier["shape"];
  fill: string;
  stroke: string;
  strokeWidth: number;
}) {
  switch (shape) {
    case "circle":
      return <circle cx="50" cy="50" r="44" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
    case "hex":
      // Pointy-top hexagon
      return (
        <polygon
          points="50,4 92,28 92,72 50,96 8,72 8,28"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      );
    case "star":
      // 5-point star
      return (
        <polygon
          points="50,5 61,38 96,38 67,59 78,93 50,72 22,93 33,59 4,38 39,38"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      );
    case "diamond":
      return (
        <polygon
          points="50,4 96,50 50,96 4,50"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      );
  }
}
