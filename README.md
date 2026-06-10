# FounderOS

Personal operating system for builders. Track actions, not feelings.

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind · Framer Motion · Recharts · cmdk · LocalStorage.

## Run
```bash
npm install
npm run dev
```
Then open http://localhost:3000.

## Architecture

Data flows through a single `StoreProvider` (`lib/store.tsx`) that wraps a flat `AppState` persisted to localStorage. The persistence layer (`lib/storage.ts`) is intentionally isolated so it can be swapped for Supabase later — replace `load` / `save` with async client calls and lift the store into a server-aware variant. Types live in `types/`.

## Routes

| Path | Purpose |
| --- | --- |
| `/` | Daily dashboard, score ring, 14-day trend |
| `/startup` | iunami actions, 30-day chart, streak |
| `/work` | Part-time task queue |
| `/school` | Deliverables with urgency |
| `/health` | Sleep, workout, hydration, mood |
| `/focus` | Anti-dopamine inputs |
| `/checkin` | Founder reflection log |
| `/review` | Auto weekly review with wins/challenges |
| `/analytics` | 30-day chart wall |

## Keyboard
- `⌘K` / `Ctrl+K` — command palette
