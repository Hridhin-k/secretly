import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

export function hashVaultPasscode(passcode: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(passcode, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyVaultPasscode(passcode: string, encoded: string | null | undefined): boolean {
  if (!encoded) return false;
  const parts = encoded.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hashHex] = parts;
  const derived = scryptSync(passcode, salt, 64);
  const expected = Buffer.from(hashHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export async function verifyVaultToken(
  supabase: SupabaseClient,
  userId: string,
  token: string | null | undefined,
): Promise<boolean> {
  if (!token || !token.trim()) return false;
  const nowIso = new Date().toISOString();
  const { data } = await supabase
    .from("vault_sessions")
    .select("token")
    .eq("token", token.trim())
    .eq("user_id", userId)
    .gt("expires_at", nowIso)
    .maybeSingle();
  return Boolean(data);
}
