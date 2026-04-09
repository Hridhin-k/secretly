# Secretly

Anonymous confessional social app (Next.js App Router + Supabase).

## Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` (anon key)
3. Apply SQL in `supabase/migrations/` via Supabase SQL Editor or `supabase db push`
4. Run: `npm run dev` → [http://localhost:3000](http://localhost:3000)

## Scripts

| Command        | Description                |
| -------------- | -------------------------- |
| `npm run dev`  | Dev server on port 3000    |
| `npm run build`| Production build           |
| `npm run lint` | Typecheck (`tsc --noEmit`) |
| `npm run format` | Format `src` with Prettier |

## Features (overview)

- Community feed with pagination, trending, and search (`?q=`)
- Profile vault for your own whispers
- Comments with DB notifications for post authors (see migration `00000000000004_...`)
- Public confession URLs (`/confession/[id]`) for sharing (requires anon RLS policies)
- Rate limits on write APIs (in-memory per instance)
