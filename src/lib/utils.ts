import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FALLBACK_AVATAR = "https://picsum.photos/seed/anon/100/100";

/** Avoid `<img src="">` when profile/author URLs are missing from the API. */
export function safeAvatarSrc(url: string | null | undefined): string {
  const t = typeof url === "string" ? url.trim() : "";
  return t.length > 0 ? t : FALLBACK_AVATAR;
}
