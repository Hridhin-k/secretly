export type Atmosphere = "midnight" | "neon" | "sunset" | "void" | "aurora";
export type ReactionType = "like" | "funny" | "relatable" | "controversial";
export type ConfessionCategory = "Love" | "Work" | "Friends" | "Dark secrets";
export type MoodTag = "sad" | "angry" | "funny" | "neutral";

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
  category?: ConfessionCategory;
  mood?: MoodTag;
  locationCity?: string;
  expiresAt?: string;
  voiceNoteUrl?: string;
  sensitive?: boolean;
  shadowBanned?: boolean;
  /** Vault-only/private post; visible to author only outside their profile. */
  isPrivate?: boolean;
  createdAt?: string;
  reactionCounts?: Record<ReactionType, number>;
  poll?: {
    question: string;
    yes: number;
    no: number;
  };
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
  parentId?: string;
  sensitive?: boolean;
  shadowBanned?: boolean;
}

export interface ReportItem {
  id: string;
  targetType: "confession" | "comment";
  targetId: string;
  reason: string;
  createdAt: string;
  reporterId: string;
}

export interface AppNotification {
  id: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface TrendingWhisper {
  id: string;
  text: string;
  count: string;
}

export interface AppData {
  atmospheres: Record<Atmosphere, string>;
  confessions: Confession[];
  trendingWhispers: TrendingWhisper[];
  sidebar: {
    navItems: Array<{
      icon: "Home" | "TrendingUp" | "Bell" | "MessageSquare" | "Shield";
      label: string;
      path: string;
    }>;
  };
  topNav: {
    searchPlaceholder: string;
    currentUser: {
      name: string;
      levelLabel: string;
      avatar: string;
    };
  };
  home: {
    heroBadge: string;
    heroTitlePrefix: string;
    heroTitleAccent: string;
    heroTitleSuffix: string;
    heroDescription: string;
    primaryCta: string;
    secondaryCta: string;
    feedTabs: string[];
    loadMoreCta: string;
  };
  auth: {
    socialProviders: Array<"Chrome" | "Github" | "Twitter">;
    legal: {
      privacyLabel: string;
      termsLabel: string;
    };
  };
  newConfession: {
    atmospheres: Array<{
      id: Atmosphere;
      label: string;
      color: string;
    }>;
  };
  trendingPage: {
    topics: Array<{
      id: string;
      title: string;
      whispers: string;
      color: string;
      icon: "Star" | "Flame" | "Heart" | "MessageCircle";
      size: "small" | "medium" | "large";
      activeWhisperers?: string;
      avatarSeeds?: string[];
    }>;
    stats: Array<{
      label: string;
      value: string;
      icon: "Star" | "Flame" | "Heart" | "MessageCircle";
      color: string;
    }>;
  };
  trendingSidebar: {
    challenge: {
      badge: string;
      title: string;
      description: string;
      cta: string;
    };
    footerLinks: string[];
    copyright: string;
  };
  vault: {
    profile: {
      name: string;
      status: string;
      bio: string;
      avatar: string;
    };
    stats: Array<{
      label: string;
      value: string;
      icon: "Star" | "Heart" | "MessageCircle";
    }>;
    cards: Array<{
      id: string;
      kind: string;
      content: string;
      savedAt: string;
      cta: string;
    }>;
    securitySettings: Array<{
      title: string;
      description: string;
      enabled: boolean;
    }>;
  };
  confessionDetail: {
    composerAvatar: string;
    comments: Array<{
      id: string;
      author: string;
      timeAgo: string;
      content: string;
      avatar: string;
    }>;
  };
}
