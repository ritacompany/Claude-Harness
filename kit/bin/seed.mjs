// Files his words that a project already keeps verbatim (copied from chats by script) into a
// workstream's words file, so the kit starts with what he has already said instead of nothing.
//   node .claude/harness/bin/seed.mjs <workstream> <verbatim file>...
// Each "## " section of a file becomes one entry, its heading kept as the time; a file with no
// sections becomes one entry. Running it twice adds nothing. Prints SEEDED <n>.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig, appendEntry, wordsFile } from "../lib/core.mjs";

const proj = process.env.CLAUDE_PROJECT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const [name, ...files] = process.argv.slice(2);
if (!loadConfig(proj).workstreams.some(w => w.name === name)) { console.error(`FAIL: no workstream named ${name}`); process.exit(1); }
let added = 0;
for (const f of files) {
  const text = fs.readFileSync(path.resolve(proj, f), "utf8").replace(/\r/g, "");
  const tag = "seed:" + path.basename(f, ".md").replace(/\s+/g, "-");
  const parts = text.split(/^## /m);
  // Text before the first section counts too, without its title and a "Copied by ..." note.
  const lead = parts[0].split(/\n\s*\n/).filter(p => p.trim() && !/^#/.test(p.trim()) && !/^Copied by/i.test(p.trim())).join("\n\n");
  const sections = parts.length > 1 ? (lead.trim() ? ["(before the sections)\n" + lead, ...parts.slice(1)] : parts.slice(1)) : [lead];
  for (const s of sections) {
    const [head, ...rest] = parts.length > 1 ? s.split("\n") : ["", s];
    if (head === "(before the sections)") { const b = rest.join("\n").trim(); if (appendEntry(wordsFile(proj, name), tag, b, path.basename(f, ".md"))) added++; continue; }
    const body = rest.join("\n").trim();
    if (!body) continue;
    const ts = (head.match(/\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/) || [head.trim().slice(0, 40).replace(/\s+/g, "_") || path.basename(f)])[0].replace(" ", "T");
    if (appendEntry(wordsFile(proj, name), tag, body, ts)) added++;
  }
}
console.log(`SEEDED ${added}`);
