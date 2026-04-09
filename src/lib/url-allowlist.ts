/**
 * Restrict user-supplied media URLs to https and known-safe hosts.
 * Set NEXT_PUBLIC_ALLOW_MEDIA_HOSTS=comma,separated,host.suffixes for extra CDNs.
 */

function extraHosts(): string[] {
  const raw = process.env.NEXT_PUBLIC_ALLOW_MEDIA_HOSTS ?? "";
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedMediaUrl(url: string | undefined | null): boolean {
  if (url == null || !String(url).trim()) return true;
  try {
    const u = new URL(String(url).trim());
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    if (host === "images.unsplash.com" || host.endsWith(".supabase.co")) return true;
    if (host.endsWith("picsum.photos")) return true;
    for (const h of extraHosts()) {
      if (host === h || host.endsWith(`.${h}`)) return true;
    }
    return false;
  } catch {
    return false;
  }
}
