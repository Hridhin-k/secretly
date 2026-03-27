import { Confession, TrendingWhisper } from "./types";

export const MOCK_CONFESSIONS: Confession[] = [
  {
    id: "1",
    content: "I still check my ex's Spotify playlists to see what mood they're in. It's been 2 years. I'm pathetic.",
    authorId: "user1",
    authorName: "MidnightGhost",
    authorAvatar: "https://picsum.photos/seed/ghost/100/100",
    timestamp: "2h ago",
    likes: 1240,
    comments: 84,
    shares: 12,
    atmosphere: "midnight",
    isViral: true,
    tags: ["#regret", "#love", "#spotify"]
  },
  {
    id: "2",
    content: "I'm the reason our office coffee machine has been 'broken' for three weeks. I accidentally dropped a paperclip in it and I'm too scared to tell anyone.",
    authorId: "user2",
    authorName: "CoffeeCriminal",
    authorAvatar: "https://picsum.photos/seed/coffee/100/100",
    timestamp: "5h ago",
    likes: 850,
    comments: 42,
    shares: 5,
    atmosphere: "neon",
    tags: ["#office", "#secret", "#fail"]
  },
  {
    id: "3",
    content: "The view from my balcony tonight makes me feel like I'm in a movie. Sometimes I just want to disappear into the city lights.",
    authorId: "user3",
    authorName: "UrbanDreamer",
    authorAvatar: "https://picsum.photos/seed/city/100/100",
    timestamp: "1h ago",
    likes: 2100,
    comments: 156,
    shares: 45,
    atmosphere: "aurora",
    image: "https://picsum.photos/seed/cityscape/800/600",
    tags: ["#aesthetic", "#city", "#night"]
  },
  {
    id: "4",
    content: "I told my parents I'm working late, but I'm actually just sitting in my car eating nuggets and listening to 2000s emo music. I need this peace.",
    authorId: "user4",
    authorName: "NuggetQueen",
    authorAvatar: "https://picsum.photos/seed/nugget/100/100",
    timestamp: "30m ago",
    likes: 450,
    comments: 28,
    shares: 2,
    atmosphere: "sunset",
    tags: ["#peace", "#food", "#emo"]
  }
];

export const TRENDING_WHISPERS: TrendingWhisper[] = [
  { id: "1", text: "The Paperclip Incident", count: "12.4k whispers" },
  { id: "2", text: "Spotify Stalking", count: "8.2k whispers" },
  { id: "3", text: "Office Secrets", count: "5.1k whispers" },
  { id: "4", text: "Midnight Regrets", count: "3.9k whispers" }
];

export const ATMOSPHERES = {
  midnight: "bg-gradient-to-br from-[#0e0e14] to-[#1a1a2e] border-blue-500/20",
  neon: "bg-gradient-to-br from-[#0e0e14] to-[#2d1b4d] border-purple-500/20",
  sunset: "bg-gradient-to-br from-[#0e0e14] to-[#4d1b1b] border-orange-500/20",
  void: "bg-gradient-to-br from-[#0e0e14] to-[#000000] border-white/10",
  aurora: "bg-gradient-to-br from-[#0e0e14] to-[#1b4d3e] border-emerald-500/20",
};
