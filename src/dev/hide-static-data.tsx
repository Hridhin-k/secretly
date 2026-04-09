"use client";

import React from "react";

type HideStaticContextValue = {
  hideStaticData: boolean;
  toggleHideStaticData: () => void;
};

const HideStaticContext = React.createContext<HideStaticContextValue>({
  hideStaticData: false,
  toggleHideStaticData: () => {},
});

/** Same routes as default sidebar nav — used when CMS-driven labels are hidden (dev toggle). */
export const CORE_NAV_ITEMS = [
  { icon: "Home" as const, label: "Home", path: "/" },
  { icon: "TrendingUp" as const, label: "Trending", path: "/trending" },
  { icon: "Bell" as const, label: "Notifications", path: "/notifications" },
  { icon: "Shield" as const, label: "Vault", path: "/vault" },
];

export function HideStaticDataProvider({ children }: { children: React.ReactNode }) {
  // Static/demo content is always enabled.
  const hideStaticData = false;
  const toggleHideStaticData = React.useCallback(() => {}, []);

  const value = React.useMemo(
    () => ({ hideStaticData, toggleHideStaticData }),
    [hideStaticData, toggleHideStaticData],
  );

  return <HideStaticContext.Provider value={value}>{children}</HideStaticContext.Provider>;
}

export function useHideStaticData() {
  return React.useContext(HideStaticContext);
}

// Kept for compatibility with stale HMR/module references.
export function StaticDataDevButton() {
  return null;
}
