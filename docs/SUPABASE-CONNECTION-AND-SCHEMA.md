# Supabase: connection, migrations, and schema for Secretly

## 1. How you connect (already in this repo)

Your app connects using:

| Piece | Role |
|--------|------|
| **Environment variables** | `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` in `.env.local` (never commit). |
| **Browser** | `import { createClient } from "@/utils/supabase/client"` |
| **Server (RSC / Route Handlers)** | `import { createClient } from "@/utils/supabase/server"` then `await createClient()` |
| **Middleware** | `middleware.ts` calls `updateSession()` so auth cookies stay fresh on each request. |

**Verify connection** (after tables exist):

```bash
# In Supabase Dashboard → SQL Editor, or from app:
```

```sql
select 1;
```

Or add a temporary server page that runs `const supabase = await createClient(); const { data, error } = await supabase.from('profiles').select('count');`.

---

## 2. Migrations: what they are

**Migrations** are versioned SQL files that define your database (tables, indexes, RLS, functions). They let you:

- Reproduce the same schema on **staging** and **production**
- Review changes in Git
- Apply updates safely

### Option A — Supabase Dashboard (quick start)

1. Open **SQL Editor** in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Paste the contents of `supabase/migrations/00000000000000_initial_secretly_schema.sql`.
3. Run it.
4. Check **Table Editor** for new tables.

Use this when you are not using the CLI yet.

### Option B — Supabase CLI (recommended for teams)

1. Install: `npm i -g supabase` (or see [CLI docs](https://supabase.com/docs/guides/cli)).
2. Login: `supabase login`.
3. Link project: `supabase link --project-ref <your-project-ref>` (ref is the subdomain of `https://<ref>.supabase.co`).
4. Copy migration files into `supabase/migrations/`.
5. Push: `supabase db push` (applies pending migrations to the linked remote DB).

Local development can use `supabase start` (Docker) for a local Postgres that matches production.

### Option C — MCP / AI-assisted

If you use the **Supabase MCP** in Cursor, you can still **apply** SQL via the dashboard or CLI; MCP helps explore and run SQL, but the **source of truth** for production should remain migration files in Git.

---

## 3. Tables needed (mapped to the app)

This matches `src/types.ts`, `mock-social`, and `docs/SECRETLY-APPLICATION.md`.

| Table | Purpose |
|--------|---------|
| **profiles** | One row per `auth.users` user: display name, avatar, moderation fields (`toxic_strikes`, `shadow_banned`), `last_post_at` for rate limiting. |
| **confessions** | Posts: content, per-post `anon_name`, atmosphere, category, mood, city, media URLs, expiry, flags, optional poll columns, `tags[]`, counts. |
| **confession_reactions** | One row per (user, confession): `reaction_type` (`like`, `funny`, `relatable`, `controversial`). |
| **comments** | Threaded comments: `parent_id` for replies, `anon_name`, moderation flags. |
| **bookmarks** | `(user_id, confession_id)` pairs. |
| **poll_votes** | One vote per user per confession poll (`yes` / `no`). |
| **reports** | User reports on confessions or comments. |
| **notifications** | In-app notifications per user. |

**Auth**: Use **Supabase Auth** (`auth.users`) — not the old mock `localStorage` users. `profiles.id` = `auth.users.id`.

**Storage** (optional next step): buckets for `avatars`, `voice_confessions` — store **paths** in `profiles.avatar_url` / `confessions.voice_url`.

---

## 4. Security (RLS)

Row Level Security must be **enabled** on every table in `public`, with policies that:

- Let users **read** public data (e.g. non–shadow-banned confessions).
- Let authors **read** their own shadow-banned content.
- Restrict **insert/update/delete** to the right `auth.uid()`.

The bundled migration includes **starter** policies; tighten them before production (especially reports and admin).

---

## 5. Next steps in the app code

1. Replace `mock-auth` with `supabase.auth.signUp` / `signInWithPassword` / `signOut` and read session via `createClient()` or `getUser()`.
2. Replace `mock-social` reads/writes with queries against these tables (or PostgREST + RLS).
3. Move rate limiting and toxic-word checks to **Edge Functions** or **Postgres functions** if you want them server-authoritative.

---

## 6. File reference

- Initial SQL: `supabase/migrations/00000000000000_initial_secretly_schema.sql`
- Client helpers: `utils/supabase/client.ts`, `utils/supabase/server.ts`, `utils/supabase/middleware.ts`
