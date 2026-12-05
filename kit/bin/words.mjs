// Prints the block a brief carries for a workstream: his words verbatim, its card and its sources.
//   node .claude/harness/bin/words.mjs <workstream> [--session <id>]
import { loadConfig, renderWords, modeCard, rel, wordsFile } from "../lib/core.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const proj = process.env.CLAUDE_PROJECT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const name = process.argv[2];
const si = process.argv.indexOf("--session");
const session = si > 0 ? process.argv[si + 1] : "none";
const w = loadConfig(proj).workstreams.find(x => x.name === name);
if (!w) { console.error(`FAIL: no workstream named ${name} in .claude/harness/workstreams.json`); process.exit(1); }
const f = rel(proj, wordsFile(proj, w.name));
console.log([
  `Workstream: ${w.name} (${w.mode})`,
  `All of his words on it: ${f}`,
  ...(w.read_first || []).length ? ["Read first: " + w.read_first.join(", ")] : [],
  "",
  renderWords(proj, w, session).replace(/^His words from earlier chats/m, "His words"),
  "",
  "How this kind of work is done:",
  modeCard(proj, w.mode),
].join("\n"));
