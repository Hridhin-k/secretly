import type { AppData, Atmosphere } from "../types";

/** Card gradient classes — design tokens, not CMS copy. */
export const ATMOSPHERE_CARD_GRADIENTS: Record<Atmosphere, string> = {
  midnight: "bg-gradient-to-br from-[#0e0e14] to-[#1a1a2e] border-blue-500/20",
  neon: "bg-gradient-to-br from-[#0e0e14] to-[#2d1b4d] border-purple-500/20",
  sunset: "bg-gradient-to-br from-[#0e0e14] to-[#4d1b1b] border-orange-500/20",
  void: "bg-gradient-to-br from-[#0e0e14] to-[#000000] border-white/10",
  aurora: "bg-gradient-to-br from-[#0e0e14] to-[#1b4d3e] border-emerald-500/20",
};

/**
 * Empty shell used before `site_config` is loaded. All product copy and demo content
 * is expected from the database (see migrations); nothing is read from app-data.json.
 */
export function emptyAppData(): AppData {
  return {
    atmospheres: { ...ATMOSPHERE_CARD_GRADIENTS },
    confessions: [],
    trendingWhispers: [],
    sidebar: { navItems: [] },
    topNav: {
      searchPlaceholder: "",
      currentUser: { name: "", levelLabel: "", avatar: "" },
    },
    home: {
      heroBadge: "",
      heroTitlePrefix: "",
      heroTitleAccent: "",
      heroTitleSuffix: "",
      heroDescription: "",
      primaryCta: "",
      secondaryCta: "",
      feedTabs: [],
      loadMoreCta: "",
    },
    auth: {
      socialProviders: [],
      legal: { privacyLabel: "", termsLabel: "" },
    },
    newConfession: { atmospheres: [] },
    trendingPage: { topics: [], stats: [] },
    trendingSidebar: {
      challenge: { badge: "", title: "", description: "", cta: "" },
      footerLinks: [],
      copyright: "",
    },
    vault: {
      profile: { name: "", status: "", bio: "", avatar: "" },
      stats: [],
      cards: [],
      securitySettings: [],
    },
    confessionDetail: { composerAvatar: "", comments: [] },
  };
}
