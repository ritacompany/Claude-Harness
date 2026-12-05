// PreToolUse on Agent, Task, Workflow and the cloud session tools. A brief that hands out work in a
// workstream carries his words for it verbatim, so the worker makes the thing from what he said,
// not from a summary. A brief that owns no workstream says "Owns: none (<reason>)".
import { readInput, projectDir, loadConfig, workstreamsInText, wordsFor, rel, wordsFile, loadState, saveState, log, BLOCK_CAP } from "../lib/core.mjs";

const input = readInput();
const proj = projectDir(input);
const cfg = loadConfig(proj);
if (!cfg.workstreams.length) process.exit(0);
const ti = input.tool_input || {};
const brief = [ti.prompt, ti.message, ti.script, ti.description, typeof ti.args === "string" ? ti.args : ""].filter(Boolean).join("\n");
if (!brief.trim()) process.exit(0);
if (/Owns:\s*none\s*\(\s*\S[^)]*\)/i.test(brief)) process.exit(0);

const session = String(input.session_id || "unknown").slice(0, 12);
const st = loadState(proj, session);
let named = workstreamsInText(cfg, brief);
if (!named.length && st.active) named = cfg.workstreams.filter(w => w.name === st.active);
if (!named.length) process.exit(0);

const norm = t => String(t).toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9']+/g, " ").trim();
const nb = norm(brief);
const problems = [];
for (const w of named) {
  const f = wordsFor(proj, w, session, 0);
  const file = rel(proj, wordsFile(proj, w.name));
  const missingWords = f.mine.filter(e => norm(e.text).split(" ").length >= 3 && !nb.includes(norm(e.text)));
  if (missingWords.length) problems.push(`${w.name}: ${missingWords.length} of his messages in this chat are not in the brief word for word.`);
  if (f.total > f.mine.length && !brief.includes(file)) problems.push(`${w.name}: the brief does not point the worker at ${file}, where his earlier words are.`);
  for (const src of w.read_first || []) if (!brief.includes(src)) problems.push(`${w.name}: the brief does not name ${src}, which this work reads first.`);
}
if (!problems.length) { log(proj, { hook: "brief", session, outcome: "passed", ws: named.map(w => w.name) }); process.exit(0); }

const key = "brief";
st.blocks[key] = (st.blocks[key] || 0) + 1;
saveState(proj, session, st);
if (st.blocks[key] > BLOCK_CAP) {
  log(proj, { hook: "brief", session, outcome: "released", problems });
  process.stderr.write("kit: brief let through after " + BLOCK_CAP + " holds: " + problems.join(" ") + "\n");
  process.exit(0);
}
log(proj, { hook: "brief", session, outcome: "held", problems });
process.stderr.write([
  "Held: this brief hands out work without his words.",
  ...problems.map(p => "- " + p),
  "",
  "Paste the block from: " + named.map(w => `node .claude/harness/bin/words.mjs ${w.name}`).join(" ; "),
  "or, if the brief really owns none of that work, add a line: Owns: none (<reason>)",
].join("\n") + "\n");
process.exit(2);
