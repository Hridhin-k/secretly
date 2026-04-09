-- Editable marketing / UI copy (merge with app defaults in the Next.js layer).
create table if not exists public.site_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

comment on table public.site_config is 'Key/value AppData slices; see migrations 02–03 (home, sidebar, atmospheres, confessions, confession_detail, etc.)';

alter table public.site_config enable row level security;

create policy "site_config_select_all"
  on public.site_config for select
  using (true);

-- Bump confession.comment_count when a comment is inserted
create or replace function public.increment_confession_comment_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.confessions
  set comment_count = comment_count + 1
  where id = new.confession_id;
  return new;
end;
$$;

drop trigger if exists tr_comments_increment_count on public.comments;
create trigger tr_comments_increment_count
  after insert on public.comments
  for each row
  execute function public.increment_confession_comment_count();

-- Seed CMS copy (see also 00000000000003_site_config_full_app_data.sql); safe to re-run with upsert
insert into public.site_config (key, value) values
('home', '{
  "heroBadge": "New Viral Whispers",
  "heroTitlePrefix": "What''s your",
  "heroTitleAccent": "deepest",
  "heroTitleSuffix": "secret?",
  "heroDescription": "Join thousands of anonymous souls sharing their most intimate thoughts, regrets, and moments.",
  "primaryCta": "Post a Secret",
  "secondaryCta": "Explore Trends",
  "feedTabs": ["For You", "Following", "Global", "Viral"],
  "loadMoreCta": "Load More Whispers"
}'::jsonb),
('trending_sidebar', '{
  "challenge": {
    "badge": "Weekly Challenge",
    "title": "Share your most embarrassing office moment",
    "description": "Join 1,240 others who whispered their secrets this week.",
    "cta": "Join Now"
  },
  "footerLinks": ["Privacy", "Terms", "Safety", "Help", "About"],
  "copyright": "© 2026 Secretly Inc."
}'::jsonb),
('top_nav', '{
  "searchPlaceholder": "Search whispers, secrets, or people..."
}'::jsonb),
('auth', '{
  "socialProviders": ["Chrome", "Github", "Twitter"],
  "legal": {
    "privacyLabel": "Privacy Policy",
    "termsLabel": "Terms of Service"
  }
}'::jsonb),
('trending_page', '{
  "topics": [
    {"id": "1", "title": "Midnight Regrets", "whispers": "12.4k", "color": "from-blue-500/20 to-purple-500/20", "icon": "Star", "size": "large", "activeWhisperers": "+ 1,240 active whisperers", "avatarSeeds": ["11", "12", "13", "14"]},
    {"id": "2", "title": "Office Secrets", "whispers": "8.2k", "color": "from-orange-500/20 to-red-500/20", "icon": "Flame", "size": "small"},
    {"id": "3", "title": "Love Letters", "whispers": "5.1k", "color": "from-pink-500/20 to-rose-500/20", "icon": "Heart", "size": "medium"},
    {"id": "4", "title": "Urban Dreams", "whispers": "3.9k", "color": "from-emerald-500/20 to-teal-500/20", "icon": "Star", "size": "small"},
    {"id": "5", "title": "Coffee Crimes", "whispers": "2.8k", "color": "from-amber-500/20 to-orange-500/20", "icon": "MessageCircle", "size": "medium"},
    {"id": "6", "title": "Night Owls", "whispers": "1.5k", "color": "from-indigo-500/20 to-blue-500/20", "icon": "Star", "size": "small"}
  ],
  "stats": [
    {"label": "Total Whispers", "value": "1.2M+", "icon": "MessageCircle", "color": "text-primary"},
    {"label": "Active Souls", "value": "840k", "icon": "Star", "color": "text-secondary"},
    {"label": "Secrets Shared", "value": "450k", "icon": "Heart", "color": "text-tertiary"},
    {"label": "Vaults Locked", "value": "120k", "icon": "Flame", "color": "text-orange-400"}
  ]
}'::jsonb),
('trending_whispers', '[
  {"id": "1", "text": "The Paperclip Incident", "count": "12.4k whispers"},
  {"id": "2", "text": "Spotify Stalking", "count": "8.2k whispers"},
  {"id": "3", "text": "Office Secrets", "count": "5.1k whispers"},
  {"id": "4", "text": "Midnight Regrets", "count": "3.9k whispers"}
]'::jsonb),
('vault_demo', '{
  "profile": {
    "name": "MidnightGhost",
    "status": "Anonymous Mode Active",
    "bio": "Whispering secrets since 2024. Level 24 Soul. I believe in the power of silence and the beauty of hidden truths.",
    "avatar": "https://picsum.photos/seed/me/200/200"
  },
  "stats": [
    {"label": "Whispers", "value": "124", "icon": "MessageCircle"},
    {"label": "Hearts", "value": "8.2k", "icon": "Heart"},
    {"label": "Followers", "value": "450", "icon": "Star"}
  ],
  "cards": [
    {"id": "1", "kind": "Private Whisper", "content": "This is a private secret that only I can see. It''s safe here in the vault.", "savedAt": "Saved 2 days ago", "cta": "View Detail"},
    {"id": "2", "kind": "Private Whisper", "content": "I wrote this after midnight and decided to keep it in my vault for now.", "savedAt": "Saved 4 days ago", "cta": "View Detail"},
    {"id": "3", "kind": "Private Whisper", "content": "Some truths are easier to keep private until the right time.", "savedAt": "Saved 1 week ago", "cta": "View Detail"},
    {"id": "4", "kind": "Private Whisper", "content": "My draft secrets help me process thoughts before sharing publicly.", "savedAt": "Saved 2 weeks ago", "cta": "View Detail"}
  ],
  "securitySettings": [
    {"title": "Two-Factor Authentication", "description": "Add an extra layer of security to your vault.", "enabled": true},
    {"title": "Anonymous Mode", "description": "Hide your profile from global search results.", "enabled": false},
    {"title": "Auto-Lock Vault", "description": "Lock vault after 5 minutes of inactivity.", "enabled": true},
    {"title": "Incognito Whispering", "description": "Don''t save history of whispers you view.", "enabled": false}
  ]
}'::jsonb),
('confession_detail_meta', '{
  "composerAvatarFallback": "https://picsum.photos/seed/me/100/100"
}'::jsonb)
on conflict (key) do update set
  value = excluded.value,
  updated_at = now();
