import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

/**
 * Returns matching confession ids (content ILIKE). Client matches against loaded feed or refetches detail.
 */
export async function GET(req: NextRequest) {
  if (!configured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (q.length < 2) {
    return NextResponse.json({ ids: [] as string[] });
  }

  const pattern = `%${q.replace(/%/g, "\\%").replace(/_/g, "\\_")}%`;

  const { data, error } = await supabase
    .from("confessions")
    .select("id")
    .neq("author_id", user.id)
    .eq("shadow_banned", false)
    .ilike("content", pattern)
    .order("created_at", { ascending: false })
    .limit(40);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const ids = ((data ?? []) as { id: string }[]).map((r) => r.id);
  return NextResponse.json({ ids });
}
