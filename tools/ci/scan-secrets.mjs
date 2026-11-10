// Minimal secret scan: fails on common key patterns in tracked files. Replace with gitleaks in CI if desired.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
const patterns = [/AKIA[0-9A-Z]{16}/, /sk-[A-Za-z0-9]{20,}/, /ghp_[A-Za-z0-9]{36}/, /[0-9]{9,}:[A-Za-z0-9_-]{35}/, /-----BEGIN (RSA|EC|OPENSSH) PRIVATE KEY-----/];
const files = execSync("git ls-files", { encoding: "utf8" }).split("\n").filter(Boolean);
let bad = 0;
for (const f of files) {
  if (/\.(png|jpg|jpeg|gif|webm|mp4|woff2?|ico)$/i.test(f)) continue;
  let text; try { text = readFileSync(f, "utf8"); } catch { continue; }
  for (const p of patterns) if (p.test(text)) { console.error(`possible secret in ${f}: ${p}`); bad++; }
}
if (bad) process.exit(1); else console.log(`secret scan ok (${files.length} files)`);
