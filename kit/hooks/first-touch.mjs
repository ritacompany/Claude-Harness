// The first change to a workstream's files in a chat happens with the workstream's card, its sources
// and his words in view, and again whenever he has said something new about it.
//
// Two hook events, one rule:
//   PostToolUse on Read: reading a file in a workstream (or one of its read_first sources) delivers the
//     card and his words right then, alongside the read, before any change is composed. Never blocks.
//   PreToolUse on Write, Edit, MultiEdit and NotebookEdit: the backstop. A change goes through once the
//     card and his words have been delivered for what he has said so far and the sources named
//     read_first have been opened in this chat. Otherwise it is held with a short note saying which
//     read brings them, so a big write is not composed twice and the hold does not resend the card.
// (19 Dec: the card used to arrive inside the hold, so a 20,000 character write went out three times.)
// It never blocks the same workstream more than BLOCK_CAP times in a chat.
import { readInput, projectDir, loadConfig, rel, workstreamForFile, loadState, saveState, filesSeen, wasRead, modeCard, renderWords, fingerprint, log, BLOCK_CAP, readEntries, appendEntry, wordsFile, typedMessages, workstreamsInText, paths } from "../lib/core.mjs";
import fs from "node:fs";
import path from "node:path";

const input = readInput();
const proj = projectDir(input);
const cfg = loadConfig(proj);
const ti = input.tool_input || {};
const target = rel(proj, ti.file_path || ti.notebook_path || "");
const isRead = input.tool_name === "Read" || input.hook_event_name === "PostToolUse";
const w = workstreamForFile(cfg, target) || (isRead ? cfg.workstreams.find(x => (x.read_first || []).includes(target)) : null);
if (!w) process.exit(0);

const session = String(input.session_id || "unknown").slice(0, 12);
const st = loadState(proj, session);
// Anything he typed in this chat that no hook filed yet is filed now, from the transcript.
{
  const filedHere = new Set();
  for (const f of fs.existsSync(paths(proj).words) ? fs.readdirSync(paths(proj).words) : [])
    for (const e of readEntries(path.join(paths(proj).words, f))) if (e.session === session) filedHere.add(e.text);
  for (const t of typedMessages(input.transcript_path)) {
    if (filedHere.has(t)) continue;
    const named = workstreamsInText(cfg, t);
    for (const n of (named.length ? named : [w])) appendEntry(wordsFile(proj, n.name), session, t);
    filedHere.add(t);
  }
}
// Words he gave this chat before it touched any workstream belong to the work it touches first.
{
  const unfiled = readEntries(wordsFile(proj, "_unfiled")).filter(e => e.session === session);
  const filed = readEntries(wordsFile(proj, w.name));
  for (const e of unfiled) if (!filed.some(f => f.session === session && f.text === e.text)) appendEntry(wordsFile(proj, w.name), session, e.text, e.ts);
}
const fp = fingerprint(proj, w, session);
const seen = filesSeen(input.transcript_path, proj);
const readFirst = (w.read_first || []).filter(f => fs.existsSync(path.join(proj, f)));
const missing = seen.readable ? readFirst.filter(f => !wasRead(f, seen)) : [];
const elsewhere = process.env.KIT_OPENED && path.resolve(process.env.KIT_OPENED) !== path.resolve(proj);
const show = f => elsewhere ? path.join(proj, f) : f;
const cardFile = rel(proj, path.join(paths(proj).modes, w.mode + ".md"));
const wordsRel = rel(proj, wordsFile(proj, w.name));
const first = !(w.name in st.delivered);

if (isRead) {
  if (st.delivered[w.name] === fp) process.exit(0);
  st.delivered[w.name] = fp; st.active = w.name;
  saveState(proj, session, st);
  const unread = missing.filter(f => f !== target);
  log(proj, { hook: "first-touch", session, ws: w.name, outcome: "delivered", first, missing: unread, target });
  const msg = [
    first ? `${target} belongs to ${w.name}. Before changing anything there, take this in.` : `He has said something new about ${w.name}. Take it in before the next change.`,
    "",
    `Kind of work: ${w.mode}`,
    modeCard(proj, w.mode),
    "",
    w.notes ? `About this workstream: ${w.notes}\n` : "",
    readFirst.length ? "Read before making anything here:\n" + readFirst.map(f => `- ${show(f)}${unread.includes(f) ? "  (not opened in this chat yet)" : ""}`).join("\n") + "\n" : "",
    renderWords(proj, w, session),
    "",
    "Anything you hand to another agent for this work carries his words from this chat verbatim, the words file " + show(wordsRel) + " and the sources to read first.",
  ].filter(s => s !== "").join("\n");
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: msg } }));
  process.exit(0);
}

// The change. Delivered by a read or at his prompt, or the card and words files opened directly.
const delivered = st.delivered[w.name] === fp
  || (seen.readable && wasRead(cardFile, seen) && (!fs.existsSync(wordsFile(proj, w.name)) || wasRead(wordsRel, seen)));
if (delivered && !missing.length) {
  if (st.delivered[w.name] !== fp || st.active !== w.name) { st.delivered[w.name] = fp; st.active = w.name; saveState(proj, session, st); }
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
st.active = w.name;
saveState(proj, session, st);
log(proj, { hook: "first-touch", session, ws: w.name, outcome: "held", first, delivered, missing, target });

// Short on purpose: the card and words come with a read, never inside the hold.
const lines = [];
if (!delivered) {
  const via = fs.existsSync(path.join(proj, target)) ? target : (missing[0] || readFirst[0] || `${cardFile} and ${wordsRel}`);
  lines.push(first
    ? `Held: the first change to ${w.name} in this chat comes after its card and his words. Read ${show(via)} with the Read tool; they arrive with that read. Then make the change.`
    : `Held: he has said something new about ${w.name}. Read ${show(via)} with the Read tool; his new words arrive with that read. Then make the change.`);
}
if (missing.length) lines.push(`Read first, not opened in this chat yet: ${missing.map(show).join(", ")}.`);
process.stderr.write(lines.join("\n") + "\n");
process.exit(2);
