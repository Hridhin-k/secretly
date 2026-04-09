import type { AppData, Atmosphere, Confession, TrendingWhisper } from "../types";
import { ATMOSPHERE_CARD_GRADIENTS, emptyAppData } from "./app-data-fallbacks";

/** Empty shell; prefer `useAppData()` for CMS-backed copy after `/api/site-config` loads. */
export const appData: AppData = emptyAppData();

export const MOCK_CONFESSIONS: Confession[] = appData.confessions;
export const TRENDING_WHISPERS: TrendingWhisper[] = appData.trendingWhispers;
export const ATMOSPHERES: Record<Atmosphere, string> = ATMOSPHERE_CARD_GRADIENTS;
