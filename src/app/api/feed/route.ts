import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { buildFeedSnapshot } from "@/src/server/data/feed-builder";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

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

  const { searchParams } = new URL(req.url);
  const feedOffset = Math.max(0, Number(searchParams.get("feedOffset")) || 0);
  const feedLimit = Math.min(100, Math.max(1, Number(searchParams.get("feedLimit")) || 25));

  const snap = await buildFeedSnapshot(supabase, user.id, { feedOffset, feedLimit });
  if ("error" in snap) {
    return NextResponse.json({ error: snap.error, requestId: crypto.randomUUID() }, { status: 500 });
  }

  return NextResponse.json(snap);
}
