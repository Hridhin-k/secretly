-- Vault passcode + session tokens for protected saved confessions

alter table public.profiles
  add column if not exists vault_passcode_hash text;

create table if not exists public.vault_sessions (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists vault_sessions_user_idx on public.vault_sessions (user_id, expires_at desc);

alter table public.vault_sessions enable row level security;

create policy "vault_sessions_select_own"
  on public.vault_sessions for select
  to authenticated
  using (auth.uid() = user_id);

create policy "vault_sessions_insert_own"
  on public.vault_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "vault_sessions_delete_own"
  on public.vault_sessions for delete
  to authenticated
  using (auth.uid() = user_id);
