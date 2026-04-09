-- Public read for shared links (anon) + notify confession author on new comment

-- ---------------------------------------------------------------------------
-- Anon can read non–shadow-banned confessions (for OG / share previews)
-- ---------------------------------------------------------------------------
create policy "confessions_select_anon_visible"
  on public.confessions for select
  to anon
  using (not shadow_banned);

-- ---------------------------------------------------------------------------
-- Anon can read comments on visible confessions
-- ---------------------------------------------------------------------------
create policy "comments_select_anon_if_confession_visible"
  on public.comments for select
  to anon
  using (
    exists (
      select 1 from public.confessions c
      where c.id = comments.confession_id
        and not c.shadow_banned
    )
  );

-- ---------------------------------------------------------------------------
-- Reactions visible to anon (for counts on public card)
-- ---------------------------------------------------------------------------
create policy "reactions_select_anon"
  on public.confession_reactions for select
  to anon
  using (true);

-- ---------------------------------------------------------------------------
-- Notify confession author when someone else comments
-- ---------------------------------------------------------------------------
create or replace function public.notify_confession_author_on_comment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  owner_id uuid;
begin
  select author_id into owner_id from public.confessions where id = new.confession_id;
  if owner_id is null then
    return new;
  end if;
  if owner_id = new.author_id then
    return new;
  end if;
  insert into public.notifications (user_id, message, read)
  values (owner_id, 'New comment on your whisper', false);
  return new;
end;
$$;

drop trigger if exists on_comment_notify_author on public.comments;
create trigger on_comment_notify_author
  after insert on public.comments
  for each row
  execute procedure public.notify_confession_author_on_comment();
