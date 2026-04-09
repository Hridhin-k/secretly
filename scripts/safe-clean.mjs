import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "..");
const nextDir = path.join(root, ".next");
const nextDevDir = path.join(nextDir, "dev");

if (!fs.existsSync(nextDir)) {
  console.log("No .next directory found.");
  process.exit(0);
}

if (fs.existsSync(nextDevDir)) {
  console.error("Refusing to clean while Next dev cache exists.");
  console.error("Stop `next dev` first, then run `npm run clean`.");
  process.exit(1);
}

fs.rmSync(nextDir, { recursive: true, force: true });
console.log("Cleaned .next successfully.");
