import { config as loadEnv } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Load local env first (Next.js style), then fallback to default .env
loadEnv({ path: ".env.local" });
loadEnv();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const PASSWORD = process.env.SEED_USER_PASSWORD ?? "SecretlySeed#2026";
const USER_COUNT = 10;
const CONFESSIONS_PER_USER = 10;
const SEED_TAG = "#seed2026social";

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("Missing env vars. Required:");
  console.error("- NEXT_PUBLIC_SUPABASE_URL");
  console.error("- SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function buildUsers() {
  return Array.from({ length: USER_COUNT }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return {
      email: `seed.user.${n}@secretly.local`,
      username: `seeduser${n}`,
      avatar: `https://picsum.photos/seed/seeduser${n}/100/100`,
      levelLabel: `Lvl ${Math.min(9, i + 1)} Whisperer`,
    };
  });
}

const openers = [
  "I found out",
  "Nobody knows that",
  "I cannot believe",
  "My group chat discovered",
  "I heard through the walls that",
  "I accidentally learned",
  "The wild part is",
  "The most chaotic thing is",
  "A close friend admitted",
  "At 2 AM I realized",
];

const plots = [
  "our office wellness challenge is secretly a leaderboard for who leaves earliest.",
  "two exes keep splitting one streaming account and calling it co-parenting.",
  "a roommate schedules fake calls to avoid doing dishes.",
  "someone in my team uses \"networking\" as code for interview loops.",
  "a couple in my building broke up but still posts anniversary throwbacks.",
  "the loudest anti-drama friend sends the longest drama voice notes.",
  "a situationship ended over playlist rights and who owns the breakup songs.",
  "my friend soft-launched three different people in one month.",
  "someone keeps reserving the laundry room to rehearse apology speeches.",
  "our brunch crew has a hidden ranking based on who gets tagged first.",
];

const twists = [
  "Now everyone acts normal in public.",
  "No one has confronted it yet.",
  "The receipts are unreal.",
  "I wish I never knew.",
  "It explains so much.",
  "I cannot unsee the pattern.",
  "We all pretend this is fine.",
  "It keeps getting messier.",
  "I need outside opinions.",
  "This is peak chaos.",
];

const atmospheres = ["midnight", "neon", "sunset", "void", "aurora"];
const categories = ["Love", "Work", "Friends", "Dark secrets"];
const moods = ["neutral", "funny", "angry", "sad"];

function buildConfession(userIndex, confessionIndex) {
  const i = userIndex + confessionIndex;
  const opener = openers[(userIndex + confessionIndex) % openers.length];
  const plot = plots[(i * 3 + confessionIndex) % plots.length];
  const twist = twists[(i * 5 + userIndex) % twists.length];
  const content = `${opener} ${plot} ${twist}`;
  return {
    content,
    atmosphere: atmospheres[(userIndex + confessionIndex) % atmospheres.length],
    category: categories[(userIndex + confessionIndex * 2) % categories.length],
    mood: moods[(userIndex * 2 + confessionIndex) % moods.length],
    tags: [SEED_TAG, `#seeduser${String(userIndex + 1).padStart(2, "0")}`, "#gossip"],
  };
}

async function getExistingUsersByEmail() {
  const map = new Map();
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const users = data?.users ?? [];
    for (const u of users) {
      if (u.email) map.set(u.email.toLowerCase(), u.id);
    }
    if (users.length < perPage) break;
    page += 1;
  }
  return map;
}

async function ensureUsers(seedUsers) {
  const existing = await getExistingUsersByEmail();
  const ensured = [];

  for (const u of seedUsers) {
    const emailKey = u.email.toLowerCase();
    let userId = existing.get(emailKey);
    if (!userId) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: u.email,
        password: PASSWORD,
        email_confirm: true,
      });
      if (error) throw error;
      userId = data.user.id;
    }

    const { error: profileErr } = await supabase
      .from("profiles")
      .update({ username: u.username, avatar_url: u.avatar, level_label: u.levelLabel })
      .eq("id", userId);
    if (profileErr) throw profileErr;

    ensured.push({ ...u, id: userId });
  }
  return ensured;
}

async function reseedConfessions(users) {
  const userIds = users.map((u) => u.id);

  // Remove prior seeded confessions for these users so reruns stay deterministic.
  const { error: delErr } = await supabase
    .from("confessions")
    .delete()
    .in("author_id", userIds)
    .contains("tags", [SEED_TAG]);
  if (delErr) throw delErr;

  const rows = [];
  users.forEach((u, userIdx) => {
    for (let c = 0; c < CONFESSIONS_PER_USER; c += 1) {
      const payload = buildConfession(userIdx, c);
      rows.push({
        author_id: u.id,
        anon_name: u.username,
        content: payload.content,
        atmosphere: payload.atmosphere,
        category: payload.category,
        mood: payload.mood,
        tags: payload.tags,
      });
    }
  });

  const { error: insErr } = await supabase.from("confessions").insert(rows);
  if (insErr) throw insErr;
}

async function main() {
  const seedUsers = buildUsers();
  const users = await ensureUsers(seedUsers);
  await reseedConfessions(users);
  console.log(`Seed complete: ${users.length} users, ${users.length * CONFESSIONS_PER_USER} unique confessions.`);
}

main().catch((err) => {
  console.error("Seed failed:", err?.message ?? err);
  process.exit(1);
});
