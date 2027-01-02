// PreToolUse on Agent, Task, Workflow, SendMessage (a follow up to an agent) and the cloud session tools. A brief that hands out work in a
// workstream carries his words for it verbatim, so the worker makes the thing from what he said,
// not from a summary. A brief that owns no workstream says "Owns: none (<reason>)".
import { readInput, projectDir, loadConfig, workstreamsInText, wordsFor, rel, wordsFile, loadState, saveState, log, BLOCK_CAP, namedByPath } from "../lib/core.mjs";
import path from "node:path";

const input = readInput();
const proj = projectDir(input);
const cfg = loadConfig(proj);
if (!cfg.workstreams.length) process.exit(0);
const ti = input.tool_input || {};
const brief = [ti.prompt, ti.message, ti.script, ti.description, typeof ti.args === "string" ? ti.args : ""].filter(Boolean).join("\n");
if (!brief.trim()) process.exit(0);
const ownsNone = /Owns:\s*none\s*\(\s*\S[^)]*\)/i.test(brief);

const session = String(input.session_id || "unknown").slice(0, 12);
const st = loadState(proj, session);
let named = workstreamsInText(cfg, brief);
if (!named.length && st.active) named = cfg.workstreams.filter(w => w.name === st.active);
// "Owns: none" excuses a brief from work it only mentions, never from work whose files it hands out.
if (ownsNone) named = named.filter(w => namedByPath(w, brief));
if (!named.length) process.exit(0);

const norm = t => String(t).toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9']+/g, " ").trim();
const nb = norm(brief);
// A follow up to an agent that already has his words (SendMessage) only needs what he said since.
const followUp = input.tool_name === "SendMessage";
const handed = new Set(st.handed || []);
const problems = [];
const toPaste = {};
for (const w of named) {
  const f = wordsFor(proj, w, session, 0);
  const file = rel(proj, wordsFile(proj, w.name));
  const missingWords = f.mine.filter(e => norm(e.text).split(" ").length >= 3 && !nb.includes(norm(e.text)) && !(followUp && handed.has(e.text)));
  toPaste[w.name] = { words: missingWords, file: false, sources: [] };
  if (missingWords.length) problems.push(`${w.name}: ${missingWords.length} of his messages in this chat are not in the brief word for word.`);
  if (followUp) continue;
  if (f.total > f.mine.length && !brief.includes(file)) { problems.push(`${w.name}: the brief does not point the worker at ${file}, where his earlier words are.`); toPaste[w.name].file = true; }
  for (const src of w.read_first || []) if (!brief.includes(src)) { problems.push(`${w.name}: the brief does not name ${src}, which this work reads first.`); toPaste[w.name].sources.push(src); }
}
if (!problems.length) {
  for (const w of named) for (const e of wordsFor(proj, w, session, 0).mine) handed.add(e.text);
  st.handed = [...handed]; saveState(proj, session, st);
  log(proj, { hook: "brief", session, outcome: "passed", ws: named.map(w => w.name) });
  process.exit(0);
}

const key = "brief";
st.blocks[key] = (st.blocks[key] || 0) + 1;
saveState(proj, session, st);
if (st.blocks[key] > BLOCK_CAP) {
  log(proj, { hook: "brief", session, outcome: "released", problems });
  process.stderr.write("kit: brief let through after " + BLOCK_CAP + " holds: " + problems.join(" ") + "\n");
  process.exit(0);
}
log(proj, { hook: "brief", session, outcome: "held", problems });
// The block to paste goes in the hold itself, so a chat that cannot run commands is not stuck.
const opened = process.env.KIT_OPENED && path.resolve(process.env.KIT_OPENED) !== path.resolve(proj);
const show = f => opened ? path.join(proj, f) : f;
// Only what is missing goes in the block: the brief already carries the rest, and the hold is not the
// place to resend every earlier word (19 Dec). Pasting it as it is makes the brief pass.
const blocks = named.filter(w => toPaste[w.name].words.length || toPaste[w.name].file || toPaste[w.name].sources.length).map(w => {
  const t = toPaste[w.name];
  return [
    `Workstream: ${w.name} (${w.mode})`,
    `All of his words on it: ${show(rel(proj, wordsFile(proj, w.name)))}`,
    ...(t.sources.length ? ["Read first: " + t.sources.map(show).join(", ")] : []),
    ...(t.words.length ? ["His words in this chat, verbatim:", ...t.words.map(e => "> " + e.text.replace(/\n/g, "\n> "))] : []),
  ].join("\n");
});
process.stderr.write([
  "Held: this brief hands out work without his words.",
  ...problems.map(p => "- " + p),
  "",
  "Paste this into the brief as it is:",
  "----- begin -----",
  ...blocks,
  "----- end -----",
  "If the brief really owns none of that work, add a line instead: Owns: none (<reason>)",
].join("\n") + "\n");
process.exit(2);
