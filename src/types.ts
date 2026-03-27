export type Atmosphere = "midnight" | "neon" | "sunset" | "void" | "aurora";

export interface User {
  id: string;
  username: string;
  avatar: string;
  isAnonymous: boolean;
  vaultLocked: boolean;
}

export interface Confession {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
  atmosphere: Atmosphere;
  isViral?: boolean;
  image?: string;
  tags: string[];
}

export interface Comment {
  id: string;
  confessionId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
  likes: number;
}

export interface TrendingWhisper {
  id: string;
  text: string;
  count: string;
}
