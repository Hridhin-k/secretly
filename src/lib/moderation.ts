const TOXIC_WORDS = ["idiot", "stupid", "hate", "kill", "trash"];
const SENSITIVE_WORDS = ["self-harm", "abuse", "depression", "violence", "trauma"];

export function isSensitiveContent(text: string) {
  const t = text.toLowerCase();
  return SENSITIVE_WORDS.some((word) => t.includes(word));
}

export function containsToxicContent(text: string) {
  const t = text.toLowerCase();
  return TOXIC_WORDS.some((word) => t.includes(word));
}

export function extractHashtags(text: string) {
  return Array.from(new Set((text.match(/#[a-z0-9_]+/gi) ?? []).map((x) => x.toLowerCase())));
}

export function detectMood(text: string): "sad" | "angry" | "funny" | "neutral" {
  const t = text.toLowerCase();
  if (/(sad|cry|hurt|lonely|regret)/.test(t)) return "sad";
  if (/(angry|mad|furious|annoyed)/.test(t)) return "angry";
  if (/(haha|funny|lol|joke)/.test(t)) return "funny";
  return "neutral";
}
