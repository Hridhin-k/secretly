"use client";

import React from "react";

const STORAGE_KEY = "secretly.hideStaticData";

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
  const [hideStaticData, setHideStaticData] = React.useState(false);

  React.useEffect(() => {
    try {
      setHideStaticData(sessionStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      setHideStaticData(false);
    }
  }, []);

  const toggleHideStaticData = React.useCallback(() => {
    setHideStaticData((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = React.useMemo(
    () => ({ hideStaticData, toggleHideStaticData }),
    [hideStaticData, toggleHideStaticData],
  );

  return <HideStaticContext.Provider value={value}>{children}</HideStaticContext.Provider>;
}

export function useHideStaticData() {
  return React.useContext(HideStaticContext);
}

export function StaticDataDevButton() {
  const { hideStaticData, toggleHideStaticData } = useHideStaticData();

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <button
      type="button"
      onClick={toggleHideStaticData}
      className="fixed bottom-4 right-4 z-[500] rounded-full border border-white/20 bg-background/90 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white/80 shadow-lg backdrop-blur-md transition-all hover:border-primary/50 hover:text-primary"
      title="Toggle seeded JSON / mock marketing content (saved in sessionStorage)"
    >
      {hideStaticData ? "Static data: off" : "Static data: on"}
    </button>
  );
}
