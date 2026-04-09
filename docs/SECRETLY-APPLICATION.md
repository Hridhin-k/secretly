# Secretly — Application Documentation

This document describes the **current** Secretly codebase: stack, routes, features, components, and business logic. It reflects the repository as of the last full pass over `src/`.

---

## 1. Executive summary

**Secretly** is a **Next.js 16** (App Router) client-side application styled with **Tailwind CSS v4**. It presents an anonymous “confessional” social experience with:

- **Mock authentication** (localStorage-backed users and session).
- **Mock social engine** (confessions, reactions, comments with optional nested replies, moderation rules, bookmarks, polls, shareable image cards, trending/highlights, etc.) persisted in **localStorage**.
- **Static content and copy** driven largely by **`src/data/app-data.json`** (single JSON source of truth for marketing copy, seed confessions, navigation labels, vault copy, etc.).

There is **no real backend API**, **no database**, and **no server-side persistence** for user-generated content beyond the browser’s **localStorage**.

---

## 2. Technology stack

| Layer | Technology |
|--------|------------|
| Framework | Next.js 16.x (App Router, React Server Components where applicable) |
| UI | React 19, `motion` (animations) |
| Styling | Tailwind CSS v4 (`@import "tailwindcss"` in `src/app/globals.css`) |
| TypeScript | `strict` enabled in `tsconfig.json` |
| Icons | `lucide-react` |
| Build / dev | `next dev`, `next build`, `next start` (port 3000 in scripts) |

**Notable unused or lightly used dependencies** in `package.json` (present but not central to the app): `dotenv`, `express`, `date-fns`, `react-markdown` — they are not required for the core flows described here.

---

## 3. High-level architecture

```
┌─────────────────────────────────────────────────────────────┐
│  src/app/layout.tsx                                         │
│  AuthProvider → MockSocialProvider → AppShell → {children}  │
└─────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
  mock-auth.tsx        mock-social.tsx      AppShell + pages
  (session, users)     (confessions, etc.)   (views under src/views)
```

- **`AuthProvider`** (`src/auth/mock-auth.tsx`): session + user CRUD in localStorage.
- **`MockSocialProvider`** (`src/social/mock-social.tsx`): all “product” state for confessions, comments, reactions, etc.
- **`AppShell`** (`src/components/AppShell.tsx`): layout, route animation, **auth gating** (redirect unauthenticated users to `/auth`).

**Provider order matters**: `MockSocialProvider` is inside `AuthProvider` so social logic can read `useAuth().user`.

---

## 4. Routes (App Router)

| Route | File | Renders |
|--------|------|---------|
| `/` | `src/app/page.tsx` | `Home` view |
| `/auth` | `src/app/auth/page.tsx` | `Auth` view |
| `/trending` | `src/app/trending/page.tsx` | `Trending` view |
| `/vault` | `src/app/vault/page.tsx` | `Vault` view |
| `/confession/[id]` | `src/app/confession/[id]/page.tsx` | `ConfessionDetail` view |
| `/notifications` | `src/app/notifications/page.tsx` | Placeholder (“coming soon”) |
| `/messages` | `src/app/messages/page.tsx` | Placeholder (“coming soon”) |

Next.js also serves `/_not-found` for unknown paths.

---

## 5. File and folder map

| Path | Role |
|------|------|
| `src/app/` | App Router: `layout.tsx`, `globals.css`, route `page.tsx` files |
| `src/views/` | Page-level React components (Home, Auth, Vault, etc.) |
| `src/components/` | Reusable UI: shell, sidebar, cards, modals |
| `src/auth/mock-auth.tsx` | Mock authentication context |
| `src/social/mock-social.tsx` | Mock social / feed / moderation context |
| `src/data/app-data.json` | Static JSON: seed data + copy |
| `src/data/app-data.ts` | Imports JSON, exports typed `appData` + re-exports |
| `src/constants.ts` | Re-exports from `data/app-data` for convenience |
| `src/types.ts` | TypeScript domain + `AppData` shape |
| `src/lib/utils.ts` | `cn()` — `clsx` + `tailwind-merge` |
| `scripts/safe-clean.mjs` | Safe removal of `.next` when dev server is not using `.next/dev` |
| `next.config.ts` | `reactStrictMode: true` |
| `postcss.config.mjs` | Tailwind PostCSS plugin |

---

## 6. Data layer

### 6.1 Static data (`app-data.json`)

Loaded once as `appData` in `src/data/app-data.ts`. Includes (non-exhaustive):

- `atmospheres` — CSS class strings per atmosphere key.
- `confessions` — seed confessions for initial state.
- `trendingWhispers` — right-rail trending list.
- `sidebar.navItems` — nav links (icon keys, labels, paths).
- `topNav` — search placeholder, default “current user” display.
- `home` — hero copy, feed tab labels, CTAs.
- `auth` — social provider keys, legal link labels.
- `newConfession.atmospheres` — atmosphere picker metadata.
- `trendingPage` — bento topics + stats.
- `trendingSidebar` — challenge card, footer links, copyright.
- `vault` — profile, stats, private cards, security toggles (display-only).
- `confessionDetail` — seed comment templates (used when seeding comments per confession).

### 6.2 Runtime data (localStorage)

| Key | Purpose |
|-----|---------|
| `secretly.mock.users` | Registered users (email, password hash **plain text** in mock — not production-safe) |
| `secretly.mock.session` | Current logged-in user (no password) |
| `secretly.mock.social.state` | Full mock social state: confessions, comments map, bookmarks, reports, notifications, rate limits, reactions, poll votes, moderation fields |

---

## 7. Authentication — business logic

**Module**: `src/auth/mock-auth.tsx`  
**Hook**: `useAuth()`

### 7.1 Types

- **`AuthUser`**: `{ id, username, email, avatar, levelLabel }` (password never exposed).

### 7.2 Functions / behavior

| API | Behavior |
|-----|----------|
| `login({ email, password })` | Trims input; finds user by email (case-insensitive); compares **plain** password; on success sets session in localStorage and state. |
| `register({ username, email, password })` | Rejects duplicate email; creates user with `crypto.randomUUID()`, avatar from `picsum` seed; logs in. |
| `loginWithProvider(provider)` | Creates or reuses synthetic user `{provider}Soul` / `{provider}@mock.secretly`; logs in. |
| `logout()` | Clears session from storage and state. |
| `isLoading` | `true` until first client read of session completes. |

**Security note**: This is **mock only**. Passwords are not hashed; there is no CSRF, OAuth, or secure cookie session.

---

## 8. App shell and navigation — business logic

**Module**: `src/components/AppShell.tsx`

| Behavior | Implementation |
|----------|------------------|
| Auth loading | Shows full-screen “Loading session...” while `isLoading`. |
| Unauthenticated | Any route except `/auth` → `router.replace("/auth")`; renders `null` briefly while redirecting. |
| Authenticated on `/auth` | Redirects to `/`. |
| Authenticated elsewhere | Renders sidebar + top nav + main + trending sidebar with **Framer Motion**-style transitions on `pathname` change. |
| Auth page | No chrome (no sidebar/top nav). |

---

## 9. Social engine — business logic

**Module**: `src/social/mock-social.tsx`  
**Hook**: `useMockSocial()`

### 9.1 Internal helpers (not exported)

| Function | Purpose |
|----------|---------|
| `nowIso()` | Current ISO timestamp. |
| `relativeTime(iso)` | Human-readable relative time from ISO string. |
| `randomAnonymousName()` | Pattern `AdjectiveAnimalNN` (e.g. `SilentTiger42`). |
| `extractHashtags(text)` | Regex `#tags` → unique lowercase list. |
| `detectMood(text)` | Keyword regex → `sad` \| `angry` \| `funny` \| `neutral`. |
| `isSensitive(text)` | Substring match against `SENSITIVE_WORDS` list. |
| `containsToxic(text)` | Substring match against `TOXIC_WORDS` list. |
| `scoreConfession(c)` | Trending score: sum of reaction counts (or likes) divided by age in hours^1.15. |
| `initialState()` | Seeds confessions from `appData.confessions`, adds `createdAt`, `reactionCounts`, duplicates `appData.confessionDetail.comments` per confession id. |
| `readState()` / `useEffect` persistence | Load/save full state JSON to `secretly.mock.social.state`. |

### 9.2 Visibility rules

- **Expiring confessions**: Filtered out when `expiresAt` is in the past.
- **Shadow-banned confessions**: Hidden from everyone **except** the author (matched by `authorId` vs `useAuth().user.id`).

### 9.3 Derived lists (computed)

| Export field | Logic |
|--------------|--------|
| `confessions` | Visible list with `timestamp` refreshed from `createdAt` when present. |
| `trending` | Top 10 by `scoreConfession` descending. |
| `dailyHighlights` | Confessions whose `createdAt` is **today** (local), top 10 by score. |
| `topHashtags` | Count tags across visible confessions; top 8. |
| `commentsByConfession` | Map of `confessionId` → `Comment[]`; normalizes `timestamp` for ISO-like values. |

### 9.4 Mutations (exported)

| Method | Business rules |
|--------|----------------|
| `createConfession(input)` | Requires logged-in user. **Rate limit**: max one post per user per **60 seconds** (`lastPostAtByUser`). **Toxic content**: if toxic and user is **not** shadow-banned → block post, increment toxic strikes, return error. If user is **shadow-banned**, toxic posts are **not** blocked by that branch (content still created; visibility rules apply). **Sensitive**: sets `sensitive` flag; optional in-app notification. **Tags**: hashtags from text + category slug. **Poll**: optional `pollQuestion`. **Disappearing**: `expiresAt` = now + 24h. **Shadow ban flag** on confession when strikes ≥ 3 or user already in `shadowBannedUsers`. |
| `reactToConfession(id, reaction)` | One active reaction per user per confession (`userReactions` map); switching reaction decrements previous bucket, increments new; `likes` mirrors `reactionCounts.like`. |
| `votePoll(id, "yes"\|"no")` | One vote per user per poll (`pollVotes`); changes adjust counts. |
| `createComment({ confessionId, content, parentId? })` | Requires user. Blocks empty and **toxic** comments. New comment gets new anonymous name; increments confession `comments`; optional `parentId` for threading; pushes notification. |
| `reportTarget(type, id, reason)` | Appends to `reports`; adds notification “Report submitted…”. |
| `toggleBookmark(confessionId)` | Toggles id in `bookmarks` array. |
| `shareConfessionCard(confession)` | Draws 1080×1080 canvas PNG, triggers download; increments `shares`. |
| `markAllNotificationsRead()` | Sets all notifications `read: true`. |
| `getReplySuggestions(mood)` | Fixed template strings per mood for “AI-like” reply chips. |

### 9.5 Constants (moderation)

- **Toxic words** (example): `idiot`, `stupid`, `hate`, `kill`, `trash`.
- **Sensitive words** (example): `self-harm`, `abuse`, `depression`, `violence`, `trauma`.

---

## 10. Feature catalog (user-visible)

### 10.1 Implemented in UI + logic

| Feature | Where | Notes |
|---------|--------|--------|
| Login / Register | `src/views/Auth.tsx` | Form validation; redirects on success. |
| Social login buttons | `Auth` | Calls `loginWithProvider`; not real OAuth. |
| Session persistence | `mock-auth` | Survives refresh. |
| Route protection | `AppShell` | Unauthenticated → `/auth`. |
| Home feed | `Home` | Lists `useMockSocial().confessions`. |
| New confession | `NewConfessionModal` | Category, city, poll, voice file, 24h disappearing; calls `createConfession`. |
| Confession card | `ConfessionCard` | Reactions (like/funny/relatable/controversial), comments link, share card, bookmark, report, poll UI, voice/audio, metadata (category, mood, city, expiry), sensitive badge. |
| Confession detail | `ConfessionDetail` | Full card + composer + threaded replies + reply suggestions + report comment. |
| Trending page | `Trending` | Static bento from `appData` (not wired to live social score). |
| Vault page | `Vault` | Mostly static from `appData`; local lock toggle UI. |
| Trending sidebar | `TrendingSidebar` | Uses `TRENDING_WHISPERS` from constants / JSON. |
| Top nav | `TopNav` | Search field (no search logic); user display merges auth user with `appData` fallback; bell clears unread count via `markAllNotificationsRead`. |
| Sidebar nav | `Sidebar` | Links from JSON; Whisper opens modal; Logout clears auth and goes to `/auth`. |
| Daily highlights / trending strip | `Home` | Uses `dailyHighlights`, `trending`, `topHashtags` from social provider. |

### 10.2 Placeholder / partial

| Feature | Status |
|---------|--------|
| `/notifications` page | Static “coming soon” — does **not** list `useMockSocial().notifications`. |
| `/messages` page | Static “coming soon”. |
| Home feed tabs (“For You”, etc.) | Visual only; no filter logic. |
| Search (top nav) | No filtering wired. |
| `Trending` page topics | Data from JSON, not live trending algorithm. |
| Vault “security” toggles | Display from JSON; not connected to auth or server. |
| Push notifications | In-app notification list exists in state; **no** Web Push / service worker. |

---

## 11. Component reference

| Component | File | Responsibility |
|-----------|------|----------------|
| `AppShell` | `AppShell.tsx` | Auth gate, layout, page transitions. |
| `Sidebar` | `Sidebar.tsx` | Nav, Whisper modal trigger, logout. |
| `TopNav` | `TopNav.tsx` | Search UI, bell, user chip, notification read. |
| `TrendingSidebar` | `TrendingSidebar.tsx` | Trending list, challenge card, footer. |
| `ConfessionCard` | `ConfessionCard.tsx` | Single confession presentation + interactions. |
| `NewConfessionModal` | `NewConfessionModal.tsx` | Create confession form. |

---

## 12. View reference (`src/views/`)

| View | Purpose |
|------|---------|
| `Home.tsx` | Feed, hero, filter chrome, highlights/trending/hashtags sections. |
| `Auth.tsx` | Login/register/social UI. |
| `Trending.tsx` | Trending bento grid + stats. |
| `Vault.tsx` | Profile + vault cards + security section (mostly static). |
| `ConfessionDetail.tsx` | Detail + comments + replies. |

---

## 13. Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `next dev -p 3000` | Development server. |
| `dev:fresh` | `rm -rf .next && next dev -p 3000` | Clean dev cache then start (avoid stale Turbopack state). |
| `build` | `next build` | Production build. |
| `start` | `next start -p 3000` | Production server. |
| `clean` | `node scripts/safe-clean.mjs` | Deletes `.next` **only if** `.next/dev` does not exist (prevents deleting cache while `next dev` is running). |
| `lint` | `tsc --noEmit` | Typecheck. |

---

## 14. Known limitations (honest scope)

1. **All persistence is client-side** — clearing site data loses users and social state.
2. **No multi-device sync**, **no real moderation queue**, **no admin UI** for reports (reports are stored in state only).
3. **Passwords** in mock auth are **not** securely stored.
4. **Trending page** and **live trending** in the home sidebar use **different data sources** (JSON vs computed social state).
5. **Notifications** and **messages** routes are placeholders relative to the richer notification model inside `mock-social`.

---

## 15. Quick reference — hooks

| Hook | Module | Use |
|------|--------|-----|
| `useAuth()` | `auth/mock-auth` | `user`, `login`, `register`, `loginWithProvider`, `logout`, `isLoading` |
| `useMockSocial()` | `social/mock-social` | Feed, comments, reactions, bookmarks, notifications array, create/report/share, etc. |
| `cn(...)` | `lib/utils` | Class name merging |

---

*End of document.*
