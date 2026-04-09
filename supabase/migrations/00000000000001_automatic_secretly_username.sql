-- Automatic stylish handles on signup; guaranteed unique (case-insensitive) with retry on collision.

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username));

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

comment on function public.generate_secretly_username() is
  'Builds a non-formulaic fused handle; uniqueness checked against profiles.';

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
