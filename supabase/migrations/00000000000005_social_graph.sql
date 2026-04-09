-- Social graph: follows, blocks, user reports

create table if not exists public.user_follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint user_follows_no_self check (follower_id <> following_id)
);

create index if not exists user_follows_following_idx on public.user_follows (following_id, created_at desc);

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint user_blocks_no_self check (blocker_id <> blocked_id)
);

create index if not exists user_blocks_blocked_idx on public.user_blocks (blocked_id, created_at desc);

create table if not exists public.user_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_user_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now(),
  constraint user_reports_no_self check (reporter_id <> target_user_id)
);

create index if not exists user_reports_target_idx on public.user_reports (target_user_id, created_at desc);
create index if not exists user_reports_reporter_idx on public.user_reports (reporter_id, created_at desc);

alter table public.user_follows enable row level security;
alter table public.user_blocks enable row level security;
alter table public.user_reports enable row level security;

-- Follows: any authenticated user can read for counts/relationship checks.
create policy "user_follows_select_authenticated"
  on public.user_follows for select
  to authenticated
  using (true);

create policy "user_follows_insert_own"
  on public.user_follows for insert
  to authenticated
  with check (auth.uid() = follower_id);

create policy "user_follows_delete_own"
  on public.user_follows for delete
  to authenticated
  using (auth.uid() = follower_id);

-- Blocks: only blocker can view/mutate own blocks.
create policy "user_blocks_select_own"
  on public.user_blocks for select
  to authenticated
  using (auth.uid() = blocker_id);

create policy "user_blocks_insert_own"
  on public.user_blocks for insert
  to authenticated
  with check (auth.uid() = blocker_id);

create policy "user_blocks_delete_own"
  on public.user_blocks for delete
  to authenticated
  using (auth.uid() = blocker_id);

-- User reports: reporter can insert; reporter can view own reports.
create policy "user_reports_insert_own"
  on public.user_reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

create policy "user_reports_select_own"
  on public.user_reports for select
  to authenticated
  using (auth.uid() = reporter_id);
