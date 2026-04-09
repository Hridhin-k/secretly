import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

export async function POST(_: Request, context: { params: Promise<{ confessionId: string }> }) {
  if (!configured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { confessionId } = await context.params;
  const { error } = await supabase.from("bookmarks").upsert({
    user_id: user.id,
    confession_id: confessionId,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, context: { params: Promise<{ confessionId: string }> }) {
  if (!configured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { confessionId } = await context.params;
  const { error } = await supabase
    .from("bookmarks")
    .delete()
    .eq("user_id", user.id)
    .eq("confession_id", confessionId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
