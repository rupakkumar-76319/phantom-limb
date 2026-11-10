// Lists unchecked tasks across all specs so every session starts with the real backlog.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const root = ".kiro/specs";
if (!existsSync(root)) process.exit(0);
for (const spec of readdirSync(root)) {
  const t = join(root, spec, "tasks.md");
  if (!existsSync(t)) { console.log(`${spec}: no tasks.md yet`); continue; }
  const lines = readFileSync(t, "utf8").split("\n");
  const open = lines.filter(l => /^\s*- \[ \]/.test(l)).length;
  const done = lines.filter(l => /^\s*- \[x\]/i.test(l)).length;
  console.log(`${spec}: ${done}/${done + open} tasks done`);
}
