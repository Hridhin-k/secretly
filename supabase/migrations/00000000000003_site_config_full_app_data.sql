-- Remaining AppData slices (no app-data.json): atmospheres, nav, new-confession picker, demo confessions, top nav demo user, full confession detail.
-- Replaces partial top_nav from 00000000000002 with a row that includes currentUser.

insert into public.site_config (key, value) values
(
  'atmospheres',
  $c${
    "midnight": "bg-gradient-to-br from-[#0e0e14] to-[#1a1a2e] border-blue-500/20",
    "neon": "bg-gradient-to-br from-[#0e0e14] to-[#2d1b4d] border-purple-500/20",
    "sunset": "bg-gradient-to-br from-[#0e0e14] to-[#4d1b1b] border-orange-500/20",
    "void": "bg-gradient-to-br from-[#0e0e14] to-[#000000] border-white/10",
    "aurora": "bg-gradient-to-br from-[#0e0e14] to-[#1b4d3e] border-emerald-500/20"
  }$c$::jsonb
),
(
  'sidebar',
  $c${
    "navItems": [
      { "icon": "Home", "label": "Home", "path": "/" },
      { "icon": "TrendingUp", "label": "Trending", "path": "/trending" },
      { "icon": "Bell", "label": "Notifications", "path": "/notifications" },
      { "icon": "MessageSquare", "label": "Messages", "path": "/messages" },
      { "icon": "Shield", "label": "Vault", "path": "/vault" }
    ]
  }$c$::jsonb
),
(
  'new_confession',
  $c${
    "atmospheres": [
      { "id": "midnight", "label": "Midnight", "color": "bg-blue-500" },
      { "id": "neon", "label": "Neon", "color": "bg-purple-500" },
      { "id": "sunset", "label": "Sunset", "color": "bg-orange-500" },
      { "id": "void", "label": "Void", "color": "bg-white" },
      { "id": "aurora", "label": "Aurora", "color": "bg-emerald-500" }
    ]
  }$c$::jsonb
),
(
  'top_nav',
  $c${
    "searchPlaceholder": "Search whispers, secrets, or people...",
    "currentUser": {
      "name": "MidnightGhost",
      "levelLabel": "Lvl 24 Whisperer",
      "avatar": "https://picsum.photos/seed/me/100/100"
    }
  }$c$::jsonb
),
(
  'confession_detail',
  $c${
    "composerAvatar": "https://picsum.photos/seed/me/100/100",
    "comments": [
      { "id": "1", "author": "AnonymousSoul_1", "timeAgo": "1h ago", "content": "Don't be so hard on yourself. We all have moments like this. Sending love! ❤️", "avatar": "https://picsum.photos/seed/commenter1/100/100" },
      { "id": "2", "author": "AnonymousSoul_2", "timeAgo": "2h ago", "content": "This is actually so relatable. I thought I was the only one!", "avatar": "https://picsum.photos/seed/commenter2/100/100" },
      { "id": "3", "author": "AnonymousSoul_3", "timeAgo": "3h ago", "content": "Thank you for sharing this. It takes courage to be this honest.", "avatar": "https://picsum.photos/seed/commenter3/100/100" }
    ]
  }$c$::jsonb
),
(
  'confessions',
  $c$[
    {
      "id": "1",
      "content": "I still check my ex's Spotify playlists to see what mood they're in. It's been 2 years. I'm pathetic.",
      "authorId": "user1",
      "authorName": "MidnightGhost",
      "authorAvatar": "https://picsum.photos/seed/ghost/100/100",
      "timestamp": "2h ago",
      "likes": 1240,
      "comments": 84,
      "shares": 12,
      "atmosphere": "midnight",
      "isViral": true,
      "tags": ["#regret", "#love", "#spotify"]
    },
    {
      "id": "2",
      "content": "I'm the reason our office coffee machine has been 'broken' for three weeks. I accidentally dropped a paperclip in it and I'm too scared to tell anyone.",
      "authorId": "user2",
      "authorName": "CoffeeCriminal",
      "authorAvatar": "https://picsum.photos/seed/coffee/100/100",
      "timestamp": "5h ago",
      "likes": 850,
      "comments": 42,
      "shares": 5,
      "atmosphere": "neon",
      "tags": ["#office", "#secret", "#fail"]
    },
    {
      "id": "3",
      "content": "The view from my balcony tonight makes me feel like I'm in a movie. Sometimes I just want to disappear into the city lights.",
      "authorId": "user3",
      "authorName": "UrbanDreamer",
      "authorAvatar": "https://picsum.photos/seed/city/100/100",
      "timestamp": "1h ago",
      "likes": 2100,
      "comments": 156,
      "shares": 45,
      "atmosphere": "aurora",
      "image": "https://picsum.photos/seed/cityscape/800/600",
      "tags": ["#aesthetic", "#city", "#night"]
    },
    {
      "id": "4",
      "content": "I told my parents I'm working late, but I'm actually just sitting in my car eating nuggets and listening to 2000s emo music. I need this peace.",
      "authorId": "user4",
      "authorName": "NuggetQueen",
      "authorAvatar": "https://picsum.photos/seed/nugget/100/100",
      "timestamp": "30m ago",
      "likes": 450,
      "comments": 28,
      "shares": 2,
      "atmosphere": "sunset",
      "tags": ["#peace", "#food", "#emo"]
    }
  ]$c$::jsonb
)
on conflict (key) do update set
  value = excluded.value,
  updated_at = now();
