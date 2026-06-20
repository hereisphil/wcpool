# ⚽ WC Pool 2026 — World Cup Prediction Pool

A full-stack World Cup 2026 prediction game. Predict scores before kickoff, earn
points for correct results and exact scores, and climb the global and
friends-only leaderboards.

Built with **React + Vite + TypeScript**, **Tailwind CSS + shadcn/ui**,
**Supabase** (Postgres, Auth, Row Level Security), **TanStack Query**, and
**Vercel** serverless functions + cron.

---

## Features

- **Auth** — sign up, login, logout, forgot/reset password (Supabase Auth)
- **Predictions** — pick a score for every match; picks lock at kickoff
- **Scoring** — 3 points for the correct result, 5 for the exact score
- **Leaderboards** — global ranking + a private friends-only board
- **Friends** — search players, send/accept requests, remove friends
- **Profile** — avatar, favorite teams, personal stats & prediction history
- **News** — World Cup headlines via NewsAPI.org (server-proxied)
- **Schedule** — fixtures grouped by stage with live/finished scores
- **UX** — light/dark/system theme, mobile-first responsive layout, skeleton
  loading states, empty states with CTAs, emoji flags throughout, WCAG AA contrast

---

## Tech stack

| Layer    | Choice                                                        |
| -------- | ------------------------------------------------------------ |
| Frontend | React 19, Vite, TypeScript, Tailwind v4, shadcn/ui (base-ui) |
| Data     | TanStack Query (fetching/caching/invalidation)              |
| Backend  | Supabase (Postgres + Auth + RLS)                            |
| Serverless | Vercel Functions (`/api/*`) + Cron                        |
| External | API-Football (fixtures/scores), NewsAPI.org (news)         |

---

## Project structure

```
api/                     Vercel serverless functions
  _data/fixtures.ts      Seeded WC 2026 fallback fixtures
  _data/apiFootball.ts   API-Football fetch + normalize (with seed fallback)
  matches.ts             GET /api/matches  — proxy + cache (hides API key)
  news.ts                GET /api/news     — proxy + cache (hides API key)
  update-scores.ts       Cron — upsert scores, lock picks, award points
src/
  components/            UI + feature components (ui/ = shadcn primitives)
  hooks/                 useAuth, useMatches, usePredictions, useLeaderboard, useFriends, useProfile, useNews
  lib/                   supabase client, queryClient, scoring, flags, utils
  pages/                 Login, SignUp, ForgotPassword, ResetPassword, Schedule, Predictions, Leaderboard, News, Profile, NotFound
  types/                 database.types.ts (generated) + domain types
supabase/migrations/     0001_init.sql (schema/RLS), 0002_seed_matches.sql
vercel.json              SPA rewrites + cron schedule
```

---

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values. Never commit secrets
(`.env.local` is git-ignored).

**Client (exposed to the browser, prefixed `VITE_`)**

- `VITE_SUPABASE_URL` — Supabase project URL (e.g. `https://xxxx.supabase.co`)
- `VITE_SUPABASE_ANON_KEY` — Supabase publishable/anon key (safe; RLS protects data)

**Server only (Vercel functions)**

- `API_FOOTBALL_KEY` — [API-Football](https://www.api-football.com/) key (for `/api/matches` + score cron)
- `NEWS_API_KEY` — [NewsAPI.org](https://newsapi.org/) key (for `/api/news`)
- `SUPABASE_URL` — same as the project URL, for server functions
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key; **server only**, used by the score cron to write scores/points (bypasses RLS)
- `CRON_SECRET` — shared secret authorizing the cron endpoint (Vercel sets this automatically for scheduled runs)

> The app works **without** the API keys: matches come from a seeded fixture set
> and the news feed shows an empty state until `NEWS_API_KEY` is set.

---

## Run locally

Requires [Bun](https://bun.sh) and the [Vercel CLI](https://vercel.com/docs/cli)
(`npm i -g vercel`).

```bash
bun install

# Run the full app (Vite + serverless /api functions) together:
vercel dev
```

`vercel dev` serves the frontend and the `/api/*` functions on one origin, so the
news proxy and score updater work locally.

Frontend only (no `/api` functions):

```bash
bun run dev
```

Other scripts:

```bash
bun run build       # type-check + production build
bun run typecheck   # tsc --noEmit
bun run lint        # eslint
bun run format      # prettier --write
```

---

## Supabase setup

A `wcpool` project has already been provisioned and the schema applied. To
reproduce on a fresh project:

1. Create a Supabase project and grab the URL + anon/publishable key.
2. Run the migrations (SQL editor or `supabase db push`):
   - `supabase/migrations/0001_init.sql` — tables, RLS policies, triggers, leaderboard view
   - `supabase/migrations/0002_seed_matches.sql` — sample fixtures
3. (Optional) Regenerate types: `supabase gen types typescript --project-id <id> > src/types/database.types.ts`

**Schema overview**

- `profiles` — 1:1 with `auth.users` (display name, avatar, favorite teams); auto-created by a signup trigger
- `matches` — fixtures; read-only to clients, written by the service role
- `predictions` — one per user per match; insert/update only before kickoff; others' picks hidden until locked
- `friendships` — directed requests with `pending`/`accepted` status
- `leaderboard` — `security_invoker` view aggregating points per profile

---

## Deploying to Vercel

1. Import the repo into Vercel (framework preset: **Vite**).
2. Add all environment variables from `.env.example` in the project settings.
3. Deploy. `vercel.json` configures SPA routing and the score cron.

**Cron note:** `vercel.json` runs `/api/update-scores` once daily
(`0 12 * * *`), which fits the Vercel **Hobby** plan limit. On **Pro** you can
increase the frequency (e.g. `0 */2 * * *`) for near-live updates during the
tournament. The cron fetches final scores, locks started matches, and awards
points into Supabase.

---

## Scoring rules

| Outcome                          | Points |
| -------------------------------- | ------ |
| Correct result (W/D/L)           | 3      |
| Exact score (includes result)    | 5      |
| Wrong result                     | 0      |

Defined once in `src/lib/scoring.ts` (client preview) and mirrored in
`api/update-scores.ts` (authoritative).
