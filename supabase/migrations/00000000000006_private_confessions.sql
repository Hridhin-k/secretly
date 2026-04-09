-- Private/Vault-only confessions

alter table public.confessions
  add column if not exists is_private boolean not null default false;

create index if not exists confessions_is_private_idx on public.confessions (is_private, created_at desc);

-- Update authenticated read policy: visible if NOT shadow-banned/private, or own.
drop policy if exists "confessions_select_visible_or_own" on public.confessions;
create policy "confessions_select_visible_or_own"
  on public.confessions for select
  to authenticated
  using (
    ((not shadow_banned) and (not is_private))
    or (author_id = auth.uid())
  );

-- Update anon read policy used for public share pages.
drop policy if exists "confessions_select_anon_visible" on public.confessions;
create policy "confessions_select_anon_visible"
  on public.confessions for select
  to anon
  using ((not shadow_banned) and (not is_private));
