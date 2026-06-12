import type { Person } from "@/types";

// Demo roster shown when the Notion Directory DB isn't configured yet
// (NOTION_DIRECTORY_DB_ID unset). Avatars are remote photos with an initials
// fallback on error; banners use the built-in gradient presets so they always
// render. Connect/accept actions on these are remembered on-device.
export const SEED_PEOPLE: Person[] = [
  {
    id: "seed-aisyah",
    name: "Aisyah Rahman",
    school: "Universiti Malaya (UM)",
    birthday: "2003-04-12",
    note: "Final-year CS student building an AI study-buddy app. Loves hackathons and teh tarik.",
    avatarUrl: "https://i.pravatar.cc/200?img=47",
    bannerUrl: "gradient:violet",
    status: "suggested",
  },
  {
    id: "seed-weijie",
    name: "Tan Wei Jie",
    school: "Sunway University",
    birthday: "2002-09-30",
    note: "Actuarial science major. Side-hustling a fintech newsletter for Malaysian students.",
    avatarUrl: "https://i.pravatar.cc/200?img=12",
    bannerUrl: "gradient:ocean",
    status: "suggested",
  },
  {
    id: "seed-harith",
    name: "Harith Danial",
    school: "Asia Pacific University (APU)",
    birthday: "2004-01-08",
    note: "Cybersecurity nerd, CTF player, and part-time mechanical keyboard collector.",
    avatarUrl: "https://i.pravatar.cc/200?img=33",
    bannerUrl: "gradient:ember",
    status: "suggested",
  },
  {
    id: "seed-mei",
    name: "Lim Mei Xin",
    school: "Taylor's University",
    birthday: "2003-07-21",
    note: "Design student obsessed with typography and brand systems. Coffee > sleep.",
    avatarUrl: "https://i.pravatar.cc/200?img=5",
    bannerUrl: "gradient:forest",
    status: "suggested",
  },
  {
    id: "seed-arjun",
    name: "Arjun Pillai",
    school: "Multimedia University (MMU)",
    birthday: "2002-11-03",
    note: "Robotics & embedded systems. Currently teaching myself Rust the hard way.",
    avatarUrl: "https://i.pravatar.cc/200?img=68",
    bannerUrl: "gradient:mono",
    status: "suggested",
  },
];
