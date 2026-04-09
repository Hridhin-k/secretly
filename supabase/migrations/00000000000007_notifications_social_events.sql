-- Social event notifications:
-- - new follower
-- - reactions on your confessions
-- - poll votes on your confessions
--
-- Comments are already covered by migration 00000000000004_public_read_and_comment_notify.sql.

create or replace function public.notify_on_new_follow()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.follower_id = new.following_id then
    return new;
  end if;

  insert into public.notifications (user_id, message, read)
  values (new.following_id, 'You have a new follower', false);
  return new;
end;
$$;

drop trigger if exists on_new_follow_notify on public.user_follows;
create trigger on_new_follow_notify
  after insert on public.user_follows
  for each row
  execute procedure public.notify_on_new_follow();

create or replace function public.notify_on_confession_reaction()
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
  if owner_id = new.user_id then
    return new;
  end if;

  insert into public.notifications (user_id, message, read)
  values (owner_id, 'Someone reacted to your whisper', false);
  return new;
end;
$$;

drop trigger if exists on_reaction_notify_author on public.confession_reactions;
create trigger on_reaction_notify_author
  after insert on public.confession_reactions
  for each row
  execute procedure public.notify_on_confession_reaction();

create or replace function public.notify_on_poll_vote()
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
  if owner_id = new.user_id then
    return new;
  end if;

  insert into public.notifications (user_id, message, read)
  values (owner_id, 'Someone voted on your poll', false);
  return new;
end;
$$;

drop trigger if exists on_poll_vote_notify_author on public.poll_votes;
create trigger on_poll_vote_notify_author
  after insert on public.poll_votes
  for each row
  execute procedure public.notify_on_poll_vote();
