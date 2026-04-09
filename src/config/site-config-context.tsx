"use client";

import React from "react";
import { emptyAppData } from "../data/app-data-fallbacks";
import type { AppData } from "../types";

const SiteConfigContext = React.createContext<AppData>(emptyAppData());

export function SiteConfigProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = React.useState<AppData>(() => emptyAppData());

  React.useEffect(() => {
    fetch("/api/site-config")
      .then((r) => r.json().catch(() => null))
      .then((j: { data?: AppData | null } | null) => {
        if (j?.data) setData(j.data);
      })
      .catch(() => {});
  }, []);

  return <SiteConfigContext.Provider value={data}>{children}</SiteConfigContext.Provider>;
}

export function useAppData() {
  return React.useContext(SiteConfigContext);
}
