-- Secretly initial schema — apply via Supabase SQL Editor or `supabase db push`
-- Requires: Supabase project with Auth enabled (PostgreSQL 13+ for gen_random_uuid)

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text,
  avatar_url text,
  level_label text default 'Lvl 1 Whisperer',
  toxic_strikes integer not null default 0,
  shadow_banned boolean not null default false,
  last_post_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'App user profile; id matches auth.users.id';

create unique index profiles_username_lower_unique on public.profiles (lower(username));

create or replace function public.generate_secretly_username()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  w text[] := array[
    'gost', 'ghost', 'lemmin', 'arial', 'adrinal', 'linerush', 'seeker', 'seek', 'rusher',
    'liner', 'void', 'neon', 'cipher', 'orbit', 'echo', 'static', 'vapor', 'prism', 'rift',
    'flux', 'nexus', 'pulse', 'ember', 'frost', 'shard', 'glitch', 'whisper', 'phantom',
    'shadow', 'raven', 'spark', 'flare', 'loom', 'veil', 'mist', 'noir', 'blur', 'hive',
    'byte', 'node', 'prime', 'delta', 'sigma', 'omega', 'cosmic', 'lunar', 'solar', 'fractal',
    'pixel', 'hush', 'vault', 'dusk', 'dawn', 'soul', 'tide', 'path', 'edge', 'peak', 'cave',
    'nest', 'drift', 'trail', 'frame', 'beam', 'signal', 'stream', 'layer', 'field', 'core',
    'morph', 'shade', 'wisp', 'fuzz', 'haze', 'dust', 'ash', 'iron', 'onyx', 'jade', 'opal',
    'nox', 'vex', 'zen', 'kai', 'jax', 'rex', 'lux', 'sol', 'lun', 'neu', 'arc', 'axi', 'vel',
    'syn', 'nyx', 'zep', 'quo', 'fae', 'roe', 'hex', 'mir', 'syd', 'ash'
  ];
  glue text[] := array['', '', '', 'x', 'z', 'v', 'q', 'k', 'n', 'm'];
  mid text[] := array['in', 'is', 'on', 'um', 'ix', 'ee', 'oo', 'or', 'an', 'el', 'ar', 'en', 'un'];
  candidate text;
  i int;
  n int;
  a int;
  b int;
  c int;
  g int;
  m int;
  mode int;
  salt text;
begin
  n := array_length(w, 1);
  for i in 1..160 loop
    a := 1 + floor(random() * n)::int;
    b := 1 + floor(random() * n)::int;
    c := 1 + floor(random() * n)::int;
    g := 1 + floor(random() * array_length(glue, 1))::int;
    m := 1 + floor(random() * array_length(mid, 1))::int;
    salt := substr(md5((random()::text || clock_timestamp()::text)), 1, 2 + floor(random() * 3)::int);
    mode := floor(random() * 7)::int;
    candidate := case mode
      when 0 then w[a] || glue[g] || w[b]
      when 1 then w[b] || w[a] || w[c]
      when 2 then w[a] || mid[m] || w[b]
      when 3 then w[c] || glue[g] || w[b] || salt
      when 4 then w[a] || w[b] || w[c]
      when 5 then w[b] || mid[m] || w[a] || substr(salt, 1, 1)
      else w[c] || w[a] || mid[m] || w[b]
    end;
    candidate := lower(regexp_replace(candidate, '[^a-z0-9]', '', 'g'));
    if length(candidate) < 6 then
      candidate := candidate || salt;
    end if;
    if length(candidate) > 36 then
      candidate := left(candidate, 36);
    end if;
    if not exists (select 1 from public.profiles p where lower(p.username) = lower(candidate)) then
      return candidate;
    end if;
  end loop;
  return 'whisper' || substr(md5((random()::text || clock_timestamp()::text)), 1, 12);
end;
$$;

-- ---------------------------------------------------------------------------
-- Confessions
-- ---------------------------------------------------------------------------
create table public.confessions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  anon_name text not null,
  content text not null,
  atmosphere text not null,
  category text,
  mood text,
  location_city text,
  image_url text,
  voice_url text,
  expires_at timestamptz,
  sensitive boolean not null default false,
  shadow_banned boolean not null default false,
  is_viral boolean not null default false,
  tags text[] not null default '{}',
  poll_question text,
  poll_yes integer not null default 0,
  poll_no integer not null default 0,
  shares_count integer not null default 0,
  comment_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint confessions_atmosphere_check check (
    atmosphere in ('midnight', 'neon', 'sunset', 'void', 'aurora')
  )
);

create index confessions_author_id_idx on public.confessions (author_id);
create index confessions_created_at_idx on public.confessions (created_at desc);
create index confessions_expires_at_idx on public.confessions (expires_at) where expires_at is not null;
create index confessions_tags_gin on public.confessions using gin (tags);

-- ---------------------------------------------------------------------------
-- Reactions (one row per user per confession)
-- ---------------------------------------------------------------------------
create table public.confession_reactions (
  confession_id uuid not null references public.confessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  reaction_type text not null,
  created_at timestamptz not null default now(),
  primary key (confession_id, user_id),
  constraint confession_reactions_type_check check (
    reaction_type in ('like', 'funny', 'relatable', 'controversial')
  )
);

create index confession_reactions_user_idx on public.confession_reactions (user_id);

-- ---------------------------------------------------------------------------
-- Comments (nested via parent_id)
-- ---------------------------------------------------------------------------
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  confession_id uuid not null references public.confessions (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  parent_id uuid references public.comments (id) on delete cascade,
  anon_name text not null,
  content text not null,
  sensitive boolean not null default false,
  shadow_banned boolean not null default false,
  created_at timestamptz not null default now()
);

create index comments_confession_id_idx on public.comments (confession_id);
create index comments_parent_id_idx on public.comments (parent_id) where parent_id is not null;

-- ---------------------------------------------------------------------------
-- Bookmarks
-- ---------------------------------------------------------------------------
create table public.bookmarks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  confession_id uuid not null references public.confessions (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, confession_id)
);

-- ---------------------------------------------------------------------------
-- Poll votes (one per user per confession with a poll)
-- ---------------------------------------------------------------------------
create table public.poll_votes (
  confession_id uuid not null references public.confessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  vote text not null,
  created_at timestamptz not null default now(),
  primary key (confession_id, user_id),
  constraint poll_votes_vote_check check (vote in ('yes', 'no'))
);

-- ---------------------------------------------------------------------------
-- Reports
-- ---------------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null,
  target_id uuid not null,
  reason text not null,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint reports_target_type_check check (target_type in ('confession', 'comment'))
);

create index reports_reporter_idx on public.reports (reporter_id);

-- ---------------------------------------------------------------------------
-- Notifications
-- ---------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_user_id_created_idx on public.notifications (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Auto-create profile on signup
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  u text;
  attempts int := 0;
  avatar text;
begin
  avatar := coalesce(nullif(trim(new.raw_user_meta_data->>'avatar_url'), ''), '');

  while attempts < 120 loop
    u := public.generate_secretly_username();
    begin
      insert into public.profiles (id, username, avatar_url)
      values (new.id, u, avatar);
      return new;
    exception
      when unique_violation then
        attempts := attempts + 1;
    end;
  end loop;

  raise exception 'Could not assign a unique username';
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.confessions enable row level security;
alter table public.confession_reactions enable row level security;
alter table public.comments enable row level security;
alter table public.bookmarks enable row level security;
alter table public.poll_votes enable row level security;
alter table public.reports enable row level security;
alter table public.notifications enable row level security;

-- Profiles
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Confessions: visible if not shadow-banned globally, or viewer is author
create policy "confessions_select_visible_or_own"
  on public.confessions for select
  to authenticated
  using (
    (not shadow_banned)
    or (author_id = auth.uid())
  );

create policy "confessions_insert_own"
  on public.confessions for insert
  to authenticated
  with check (auth.uid() = author_id);

create policy "confessions_update_own"
  on public.confessions for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

create policy "confessions_delete_own"
  on public.confessions for delete
  to authenticated
  using (auth.uid() = author_id);

-- Reactions
create policy "reactions_select_authenticated"
  on public.confession_reactions for select
  to authenticated
  using (true);

create policy "reactions_write_own"
  on public.confession_reactions for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "reactions_update_own"
  on public.confession_reactions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "reactions_delete_own"
  on public.confession_reactions for delete
  to authenticated
  using (auth.uid() = user_id);

-- Comments: only if parent confession is visible to reader
create policy "comments_select_if_confession_visible"
  on public.comments for select
  to authenticated
  using (
    exists (
      select 1 from public.confessions c
      where c.id = comments.confession_id
        and ((not c.shadow_banned) or (c.author_id = auth.uid()))
    )
  );

create policy "comments_insert_authenticated"
  on public.comments for insert
  to authenticated
  with check (auth.uid() = author_id);

create policy "comments_update_own"
  on public.comments for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

create policy "comments_delete_own"
  on public.comments for delete
  to authenticated
  using (auth.uid() = author_id);

-- Bookmarks
create policy "bookmarks_select_own"
  on public.bookmarks for select
  to authenticated
  using (auth.uid() = user_id);

create policy "bookmarks_insert_own"
  on public.bookmarks for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "bookmarks_delete_own"
  on public.bookmarks for delete
  to authenticated
  using (auth.uid() = user_id);

-- Poll votes
create policy "poll_votes_select_authenticated"
  on public.poll_votes for select
  to authenticated
  using (true);

create policy "poll_votes_insert_own"
  on public.poll_votes for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "poll_votes_update_own"
  on public.poll_votes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Reports
create policy "reports_insert_authenticated"
  on public.reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

create policy "reports_select_own"
  on public.reports for select
  to authenticated
  using (auth.uid() = reporter_id);

-- Notifications
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (auth.uid() = user_id);

create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Service role bypasses RLS — use only on server with service key (never in browser)
