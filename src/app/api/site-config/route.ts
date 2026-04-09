import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { emptyAppData } from "@/src/data/app-data-fallbacks";
import { mergeAppDataFromSiteRows } from "@/src/server/data/site-config-merge";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

export async function GET() {
  if (!configured()) {
    return NextResponse.json({ data: emptyAppData(), source: "fallback" });
  }

  const supabase = await createClient();
  const { data: rows, error } = await supabase.from("site_config").select("key, value");

  if (error) {
    return NextResponse.json({ data: emptyAppData(), error: error.message, source: "error" });
  }

  const merged = mergeAppDataFromSiteRows((rows ?? []) as { key: string; value: unknown }[]);
  return NextResponse.json({ data: merged, source: "database" });
}
