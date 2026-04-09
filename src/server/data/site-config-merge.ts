import type { AppData } from "@/src/types";
import { emptyAppData } from "@/src/data/app-data-fallbacks";

type SiteRow = { key: string; value: unknown };

function deepMerge<T extends Record<string, unknown>>(base: T, patch: unknown): T {
  if (patch === null || patch === undefined || typeof patch !== "object" || Array.isArray(patch)) {
    return base;
  }
  const p = patch as Record<string, unknown>;
  const out = { ...base } as T;
  for (const k of Object.keys(p)) {
    const bv = (out as Record<string, unknown>)[k];
    const pv = p[k];
    if (pv !== null && typeof pv === "object" && !Array.isArray(pv) && bv !== null && typeof bv === "object" && !Array.isArray(bv)) {
      (out as Record<string, unknown>)[k] = deepMerge(bv as Record<string, unknown>, pv);
    } else {
      (out as Record<string, unknown>)[k] = pv;
    }
  }
  return out;
}

/**
 * Build `AppData` purely from `site_config` rows layered on an empty shell (no JSON file).
 */
export function mergeAppDataFromSiteRows(rows: SiteRow[]): AppData {
  const base = emptyAppData();
  const byKey = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  if (byKey.atmospheres && typeof byKey.atmospheres === "object" && !Array.isArray(byKey.atmospheres)) {
    base.atmospheres = deepMerge(
      base.atmospheres as unknown as Record<string, unknown>,
      byKey.atmospheres,
    ) as AppData["atmospheres"];
  }

  if (Array.isArray(byKey.confessions)) {
    base.confessions = byKey.confessions as AppData["confessions"];
  }

  if (byKey.sidebar && typeof byKey.sidebar === "object" && !Array.isArray(byKey.sidebar)) {
    base.sidebar = deepMerge(base.sidebar as unknown as Record<string, unknown>, byKey.sidebar) as AppData["sidebar"];
  }

  if (byKey.home) base.home = deepMerge(base.home as unknown as Record<string, unknown>, byKey.home) as AppData["home"];

  if (byKey.trending_sidebar)
    base.trendingSidebar = deepMerge(
      base.trendingSidebar as unknown as Record<string, unknown>,
      byKey.trending_sidebar,
    ) as AppData["trendingSidebar"];

  if (byKey.top_nav)
    base.topNav = deepMerge(base.topNav as unknown as Record<string, unknown>, byKey.top_nav) as AppData["topNav"];

  if (byKey.auth) base.auth = deepMerge(base.auth as unknown as Record<string, unknown>, byKey.auth) as AppData["auth"];

  if (byKey.new_confession && typeof byKey.new_confession === "object" && !Array.isArray(byKey.new_confession)) {
    base.newConfession = deepMerge(
      base.newConfession as unknown as Record<string, unknown>,
      byKey.new_confession,
    ) as AppData["newConfession"];
  }

  if (byKey.trending_page)
    base.trendingPage = deepMerge(
      base.trendingPage as unknown as Record<string, unknown>,
      byKey.trending_page,
    ) as AppData["trendingPage"];

  if (Array.isArray(byKey.trending_whispers)) base.trendingWhispers = byKey.trending_whispers as AppData["trendingWhispers"];

  if (byKey.vault_demo)
    base.vault = deepMerge(base.vault as unknown as Record<string, unknown>, byKey.vault_demo) as AppData["vault"];

  if (byKey.confession_detail && typeof byKey.confession_detail === "object" && !Array.isArray(byKey.confession_detail)) {
    base.confessionDetail = deepMerge(
      base.confessionDetail as unknown as Record<string, unknown>,
      byKey.confession_detail,
    ) as AppData["confessionDetail"];
  } else if (byKey.confession_detail_meta && typeof byKey.confession_detail_meta === "object") {
    const meta = byKey.confession_detail_meta as { composerAvatarFallback?: string };
    if (meta.composerAvatarFallback) {
      base.confessionDetail = {
        ...base.confessionDetail,
        composerAvatar: meta.composerAvatarFallback,
      };
    }
  }

  return base;
}
