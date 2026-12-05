// PreToolUse on Write, Edit, MultiEdit and NotebookEdit. Before the first change to a workstream's
// files in a chat, and again whenever he has said something new about it, this hands the model
// the workstream's card, its sources and his words, and holds the change until the sources named
// read_first have been opened in this chat. It is delivery at the moment of making, not a check
// afterwards: the change goes through as soon as the model has what it needs.
// It never blocks the same workstream more than BLOCK_CAP times in a chat.
import { readInput, projectDir, loadConfig, rel, workstreamForFile, loadState, saveState, filesSeen, wasRead, modeCard, renderWords, fingerprint, log, BLOCK_CAP, readEntries, appendEntry, wordsFile } from "../lib/core.mjs";
import fs from "node:fs";
import path from "node:path";

const input = readInput();
const proj = projectDir(input);
const cfg = loadConfig(proj);
const ti = input.tool_input || {};
const target = rel(proj, ti.file_path || ti.notebook_path || "");
const w = workstreamForFile(cfg, target);
if (!w) process.exit(0);

const session = String(input.session_id || "unknown").slice(0, 12);
const st = loadState(proj, session);
const fp = fingerprint(proj, w, session);
const seen = filesSeen(input.transcript_path, proj);
const readFirst = (w.read_first || []).filter(f => fs.existsSync(path.join(proj, f)));
const missing = seen.readable ? readFirst.filter(f => !wasRead(f, seen)) : [];

if (st.delivered[w.name] === fp && !missing.length) {
  if (st.active !== w.name) { st.active = w.name; saveState(proj, session, st); }
  process.exit(0);
}
const key = w.name;
st.blocks[key] = (st.blocks[key] || 0) + 1;
if (st.blocks[key] > BLOCK_CAP) {
  st.active = w.name; st.delivered[w.name] = fp; saveState(proj, session, st);
  log(proj, { hook: "first-touch", session, ws: w.name, outcome: "released", missing });
  process.stderr.write(`kit: let the change to ${target} through after ${BLOCK_CAP} holds; still unread: ${missing.join(", ") || "none"}\n`);
  process.exit(0);
}
const first = !(w.name in st.delivered);
// Words he gave this chat before it touched any workstream belong to the work it touches first.
const unfiled = readEntries(wordsFile(proj, "_unfiled")).filter(e => e.session === session);
const filed = readEntries(wordsFile(proj, w.name));
for (const e of unfiled) if (!filed.some(f => f.session === session && f.text === e.text)) appendEntry(wordsFile(proj, w.name), session, e.text, e.ts);
st.delivered[w.name] = fp; st.active = w.name;
saveState(proj, session, st);
log(proj, { hook: "first-touch", session, ws: w.name, outcome: "held", first, missing, target });

const msg = [
  first ? `Held: this is the first change to ${w.name} in this chat. Make it with the following in mind, then make the change again.`
        : `Held: he has said something new about ${w.name} since you last saw it, or its sources are still unread. Take it in, then make the change again.`,
  "",
  `Kind of work: ${w.mode}`,
  modeCard(proj, w.mode),
  "",
  w.notes ? `About this workstream: ${w.notes}\n` : "",
  readFirst.length ? "Read before making anything here:\n" + readFirst.map(f => `- ${f}${missing.includes(f) ? "  (not opened in this chat yet)" : ""}`).join("\n") + "\n" : "",
  renderWords(proj, w, session),
  "",
  "Anything you hand to another agent for this work carries his words above verbatim (node .claude/harness/bin/words.mjs " + w.name + " prints the block).",
].filter(s => s !== "").join("\n");
process.stderr.write(msg + "\n");
process.exit(2);
