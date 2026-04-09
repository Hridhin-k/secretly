import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createClient } from "@/utils/supabase/server";
import { hashVaultPasscode, verifyVaultPasscode } from "@/src/lib/vault-passcode";

function configured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);
}

export async function POST(req: NextRequest) {
  if (!configured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { passcode?: string; currentPasscode?: string; mode?: "set" | "unlock" | "lock" };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const mode = body.mode ?? "unlock";
  if (mode === "lock") {
    const token = req.headers.get("x-vault-token") ?? "";
    if (token) {
      await supabase.from("vault_sessions").delete().eq("token", token).eq("user_id", user.id);
    }
    return NextResponse.json({ ok: true });
  }

  const passcode = (body.passcode ?? "").trim();
  if (passcode.length < 4) {
    return NextResponse.json({ error: "Passcode must be at least 4 characters." }, { status: 400 });
  }

  const { data: profile, error: pErr } = await supabase
    .from("profiles")
    .select("vault_passcode_hash")
    .eq("id", user.id)
    .maybeSingle();
  if (pErr || !profile) return NextResponse.json({ error: "Profile not found." }, { status: 400 });

  const existingHash = (profile as { vault_passcode_hash?: string | null }).vault_passcode_hash ?? null;

  if (mode === "set") {
    const current = (body.currentPasscode ?? "").trim();
    if (existingHash && !verifyVaultPasscode(current, existingHash)) {
      return NextResponse.json({ error: "Current passcode is incorrect." }, { status: 403 });
    }
    const nextHash = hashVaultPasscode(passcode);
    const { error } = await supabase.from("profiles").update({ vault_passcode_hash: nextHash }).eq("id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (!existingHash || !verifyVaultPasscode(passcode, existingHash)) {
    return NextResponse.json({ error: "Incorrect passcode." }, { status: 403 });
  }
  const token = randomUUID();
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  const { error } = await supabase.from("vault_sessions").insert({
    token,
    user_id: user.id,
    expires_at: expiresAt,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, token, expiresAt });
}
