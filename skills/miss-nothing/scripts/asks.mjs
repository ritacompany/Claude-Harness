#!/usr/bin/env node
// The list behind the miss-nothing skill: copies his messages from the chat word for word, cuts them
// into short numbered pieces and fails until every piece is held by an ask.
// Grew out of ops/asks in the Mondai repo and writes the same file format, so Mondai's own check reads
// these lists too. That one cuts at full stops only, and he dictates without them: a message of about
// 500 words counted as one sentence and one vague row passed. Here no piece runs past MAX words and no
// row or Context line may hold more than ROW pieces.
//
//   asks.mjs messages [--transcript <file>]               his messages in this chat, numbered
//   asks.mjs start <folder> [--pick 1,3-5] [--file <txt>] writes <folder>/ASKS.md and his words beside it
//   asks.mjs add <ASKS.md> [--pick 6] [--file <txt>]      adds later messages; earlier numbers never move
//   asks.mjs pieces <ASKS.md>                             his words as S1..Sn
//   asks.mjs check <ASKS.md> [--final]                    ASKS OK, or FAIL lines; --final before saying done
//   asks.mjs brief <ASKS.md> <A1,A2>                      the block another chat gets, his words included
//   asks.mjs brief-check <ASKS.md> <brief.txt>            the brief carries his words for every row it owns
//   asks.mjs judge <ASKS.md> <A1|LIST> enough|short "<reason>"   the asks-judge agent only
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MAX = 28, MIN = 8, ROW = 4;
const STATUSES = ["open", "done", "handed", "his"];
const wordsOf = (t) => t.match(/\S+/g) || [];
const fold = (t) => wordsOf(String(t).toLowerCase().replace(/[‘’]/g, "'").replace(/[^\p{L}\p{N}'\s]/gu, " ")).join(" ");

// ---- his messages ----
export function transcriptPath() {
  const root = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude"), "projects");
  if (!fs.existsSync(root)) return null;
  const files = fs.readdirSync(root).flatMap((d) => {
    const dir = path.join(root, d);
    return fs.statSync(dir).isDirectory() ? fs.readdirSync(dir).filter((f) => f.endsWith(".jsonl")).map((f) => path.join(dir, f)) : [];
  });
  // This chat by its id. Without an id, only a lone transcript is safe: the newest could be another chat's.
  const id = process.env.CLAUDE_CODE_SESSION_ID;
  if (id) return files.find((f) => path.basename(f) === `${id}.jsonl`) || null;
  return files.length === 1 ? files[0] : null;
}

export function hisMessages(text) {
  const rows = text.split("\n").flatMap((l) => { try { return l.trim() ? [JSON.parse(l)] : []; } catch { return []; } });
  const hasOrigin = rows.some((r) => r.origin && typeof r.origin === "object");
  const plain = (c) => typeof c === "string" ? c : Array.isArray(c) && !c.some((b) => b?.type === "tool_result") ? c.filter((b) => b?.type === "text").map((b) => b.text).join("\n\n") : "";
  const out = [];
  for (const r of rows) {
    if (r.isSidechain || r.isMeta) continue;
    let raw = "";
    if (r.type === "user" && (!hasOrigin || r.origin?.kind === "human")) raw = plain(r.message?.content);
    // A message sent while Claude is working is stored as an attachment, not as a user row.
    const a = r.attachment;
    if (r.type === "attachment" && a?.type === "queued_command" && (a.origin?.kind === "human" || a.humanTurn)) raw = plain(a.prompt);
    const t = raw.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").replace(/\r/g, "").trim();
    if (!t || /^\[Request interrupted/.test(t) || /^<(task-notification|local-command|command-)/.test(t)) continue;
    const last = out[out.length - 1];
    if (last && t.startsWith(last.text)) { last.text = t; continue; } // the same message, sent again with more
    out.push({ text: t, ts: r.timestamp || "" });
  }
  return out;
}

// ---- cutting ----
// The reading Mondai's check uses, so numbers agree: full stops and blank lines end a piece.
export function pieces(source) {
  return source.replace(/^---[\s\S]*?\n---\n/, "").replace(/^#.*$/gm, "").replace(/\r/g, "")
    .split(/(?<=[.!?…])\s+|\n\s*\n/).map((s) => s.replace(/\s+/g, " ").trim()).filter((s) => /[A-Za-z0-9]/.test(s));
}
const STRONG = /^(but|so|because|also|then|plus|first|maybe|basically|sometimes|oh|okay|if)$/i;
const WEAK = /^(and|or|like|which|where|when|that|to|i|we|you|it's)$/i;
export function cut(sentence) {
  const out = []; let w = wordsOf(sentence);
  while (w.length > MAX) {
    const last = Math.min(MAX, w.length - MIN);
    let at = 0;
    for (const re of [STRONG, WEAK]) { for (let i = last; i >= MIN && !at; i--) if (re.test(w[i])) at = i; if (at) break; }
    at ||= last;
    out.push(w.slice(0, at).join(" ")); w = w.slice(at);
  }
  if (w.length) out.push(w.join(" "));
  return out;
}
// One message as source text: a blank line between pieces. Long pasted blocks are kept in a file of
// their own, since they are material he sent and not things he said.
export function toSource(text, savePaste = () => null) {
  const said = text.replace(/<pasted_content\b[^>]*>([\s\S]*?)<\/pasted_content[^>]*>/g, (all, inner) => {
    const f = wordsOf(inner).length > 120 && savePaste(inner.trim());
    return f ? `\n\n[he pasted a text here, saved in ${f}]\n\n` : `\n\n${inner}\n\n`;
  });
  // A line break ends a piece too: he uses them for lists. A leading # would read as a heading.
  const body = said.split(/\n+/).flatMap((l) => l.trim().split(/(?<=[.!?…])\s+/)).flatMap(cut).filter(Boolean)
    .map((p) => p.replace(/^(#|---)/, " $1")).join("\n\n");
  if (wordsOf(body).join(" ") !== wordsOf(said).join(" ")) throw new Error("words were lost while cutting; nothing written");
  return body;
}

// ---- the list ----
function cites(cell) {
  const out = [];
  for (const m of String(cell || "").matchAll(/\bS(\d+)(?:\s*-\s*S?(\d+))?/g)) for (let i = +m[1]; i <= +(m[2] || m[1]); i++) out.push(i);
  return [...new Set(out)];
}
export function parse(text) {
  const rows = text.split("\n").filter((l) => /^\|\s*[A-Z]+\d+\s*\|/.test(l)).map((l) => {
    const c = l.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
    const [id, ask, means, from, owner, status, answered, enough] = c;
    return { cols: c.length, id, ask, means, from, owner, status, answered, enough };
  });
  const context = [...text.matchAll(/^Context:\s*(.*)$/gm)].map((m) => ({ nums: cites(m[1].split("(")[0]), why: (m[1].match(/\((.*)\)/) || [])[1] || "" }));
  return { rows, context, source: (text.match(/^Source:\s*`?([^`\n]+?)`?\s*$/m) || [])[1] };
}
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
export const rowHash = (r) => sha([r.ask, r.means, r.from, r.status, r.answered, r.enough].join("\u0001"));
// What the fresh reader judged: his words and how they were turned into asks. Progress does not void it.
export const listHash = (p, source) => sha(JSON.stringify([source, p.rows.map((r) => [r.id, r.ask, r.means, r.from]), p.context]));

export function check(text, { source = null, exists = () => true, verdicts = {}, final = false } = {}) {
  const p = parse(text), faults = [], seen = new Set(), held = new Set();
  if (!p.rows.length) faults.push("no asks listed yet");
  if (!p.source || source === null) faults.push("his words cannot be read: the Source line is missing or points nowhere");
  const list = source === null ? [] : pieces(source);
  list.forEach((s, i) => { if (wordsOf(s).length > MAX) faults.push(`S${i + 1} runs ${wordsOf(s).length} words, too long to track; write his words with start or add, not by hand`); });
  for (const r of p.rows) {
    const bad = (m) => faults.push(`${r.id}: ${m}`);
    if (r.cols !== 8) { bad(`needs 8 columns, has ${r.cols} (a | inside a cell splits it)`); continue; }
    if (seen.has(r.id)) bad("used twice"); seen.add(r.id);
    if (!r.ask || !r.means) bad("the ask or what it means is empty");
    if (!r.owner) bad("no owner");
    if (!STATUSES.includes(r.status)) bad(`status "${r.status}" is not one of ${STATUSES.join(", ")}`);
    const c = cites(r.from); c.forEach((n) => held.add(n));
    if (!c.length) bad("cites none of his words");
    if (c.length > ROW) bad(`holds ${c.length} pieces of his message, more than ${ROW}: split it into the separate things he asked`);
    if (r.status === "handed" && !r.answered) bad("handed on, but not said to which chat");
    if (r.status === "done") {
      if (!r.answered) bad("done, but not where it is answered");
      if ((r.enough || "").length < 20) bad("done, but no reason the answer is enough");
      for (const f of (r.answered || "").replace(/https?:\/\/\S+/g, "").match(/[\w.-]*\/[\w./-]*\.\w+/g) || []) if (!exists(f)) bad(`answered in ${f}, which does not exist`);
      const v = verdicts[r.id];
      if (v?.hash === rowHash(r) && v.verdict === "short") bad(`the judge found it short: ${v.reason}`);
      else if (final && v?.hash !== rowHash(r)) bad("done, but not judged since it last changed");
    }
    if (final && (r.status === "open" || r.status === "handed")) bad(`still ${r.status}`);
  }
  for (const c of p.context) {
    c.nums.forEach((n) => held.add(n));
    if (c.nums.length > ROW) faults.push(`a Context line sets aside ${c.nums.length} pieces at once, more than ${ROW}`);
    if (c.why.length < 8) faults.push(`Context S${c.nums[0] ?? "?"}: say in brackets why it is not an ask`);
  }
  const lost = list.map((_, i) => i + 1).filter((n) => !held.has(n));
  if (source !== null && lost.length) faults.push(`his words held by no ask: ${lost.map((n) => "S" + n).join(", ")}`);
  for (const n of held) if (source !== null && n > list.length) faults.push(`S${n} is cited, but there are ${list.length} pieces`);
  if (final) {
    const v = verdicts.LIST;
    if (v?.hash !== listHash(p, source)) faults.push("a fresh reader has not compared this list with his words since it last changed");
    else if (v.verdict !== "enough") faults.push(`the fresh reader found something missing: ${v.reason}`);
  }
  return { faults, rows: p.rows, count: list.length, his: p.rows.filter((r) => r.status === "his").map((r) => r.id) };
}

export function brief(text, source, ids, file) {
  const { rows } = parse(text), list = pieces(source);
  const own = ids.map((id) => { const r = rows.find((x) => x.id === id); if (!r) throw new Error(`no row ${id}`); return r; });
  return [`Owns: ${ids.join(", ")} (${file})`, "His words for each, copied and not summarised:",
    ...own.map((r) => `- ${r.id}: "${cites(r.from).map((n) => list[n - 1]).join(" ")}"\n  My reading: ${r.means}`),
    "Do these and nothing outside them. His words win over my reading. Report back per id: what was done, where it is and anything of his you could not answer. Never call an ask done in part."].join("\n");
}
export function briefFaults(text, source, briefText) {
  const { rows } = parse(text), list = pieces(source), have = ` ${fold(briefText)} `, out = [];
  const ids = [...briefText.matchAll(/^\s*Owns:\s*([^(\n]*)/gm)].flatMap((m) => m[1].match(/[A-Z]+\d+/g) || []);
  if (!ids.length) return ["the brief has no Owns: line naming its asks"];
  for (const id of ids) {
    const r = rows.find((x) => x.id === id);
    if (!r) out.push(`${id}: not on the list`);
    else if (cites(r.from).some((n) => !have.includes(` ${fold(list[n - 1])} `))) out.push(`${id}: his words for it are not in the brief`);
  }
  return out;
}

// ---- command line ----
const HEAD = "| ID | His ask, short | What it means | From | Owner | Status | Answered in | Sufficient because |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n";
const judgeFile = (f) => f.replace(/\.md$/, "") + ".judge.json";
function load(file) {
  const text = fs.readFileSync(file, "utf8"), { source: rel } = parse(text), dir = path.dirname(file);
  const src = rel && path.resolve(dir, rel);
  return { text, src, source: src && fs.existsSync(src) ? fs.readFileSync(src, "utf8") : null,
    exists: (p) => fs.existsSync(path.resolve(p)) || fs.existsSync(path.resolve(dir, p)),
    verdicts: fs.existsSync(judgeFile(file)) ? JSON.parse(fs.readFileSync(judgeFile(file), "utf8")) : {} };
}
function main([cmd, a, b, c, d]) {
  const argv = process.argv.slice(3), opt = (k) => { const i = argv.indexOf(k); return i < 0 ? undefined : argv[i + 1]; };
  const die = (m) => { throw new Error(m); };
  const messages = () => {
    if (opt("--file")) return [{ text: fs.readFileSync(opt("--file"), "utf8").trim(), ts: "" }];
    const t = opt("--transcript") || transcriptPath();
    if (!t || !fs.existsSync(t)) die("this chat's record was not found; save his messages exactly as sent in a text file and pass --file");
    const all = hisMessages(fs.readFileSync(t, "utf8"));
    return all.length ? all : die("no messages of his in this chat's record");
  };
  const picked = () => {
    const all = messages().map((m, i) => ({ ...m, n: i + 1 }));
    if (!opt("--pick")) return all;
    const want = opt("--pick").split(",").flatMap((r) => { const [x, y = x] = r.split("-").map(Number); return Array.from({ length: y - x + 1 }, (_, i) => x + i); });
    const miss = want.filter((n) => !all[n - 1]);
    return !want.length || miss.length ? die(`no message ${miss.join(", ")}`) : want.map((n) => all[n - 1]);
  };
  const render = (msgs, dir) => msgs.map((m) => `# His message${m.ts ? `, ${m.ts.slice(0, 16).replace("T", " ")} UTC` : ""}, word for word\n\n` + toSource(m.text, (paste) => {
    let i = 1; while (fs.existsSync(path.join(dir, `pasted-${i}.txt`))) i++;
    fs.writeFileSync(path.join(dir, `pasted-${i}.txt`), paste + "\n"); return `pasted-${i}.txt`;
  })).join("\n\n") + "\n";
  const show = (src, from = 0) => pieces(src).forEach((s, i) => { if (i >= from) console.log(`S${i + 1}  ${s}`); });

  if (cmd === "messages") messages().forEach((m, i) => console.log(`${i + 1}  ${m.ts.slice(0, 16)}  ${wordsOf(m.text).length} words  ${m.text.replace(/\s+/g, " ").slice(0, 110)}`));
  else if (cmd === "start") {
    if (!a || a.startsWith("--")) die("start needs a folder");
    const file = path.join(a, "ASKS.md"), dir = path.join(a, "source"), src = path.join(dir, "his-words.md");
    if (fs.existsSync(file) || fs.existsSync(src)) die(`${a} already holds a list; use add, or another folder`);
    const msgs = picked(); fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(src, render(msgs, dir));
    fs.writeFileSync(file, `# What he asked\n\nSource: \`source/his-words.md\`\n\n${HEAD}`);
    console.log(`${msgs.length} message(s) saved word for word. List: ${file}\n`); show(fs.readFileSync(src, "utf8"));
  } else if (cmd === "add") {
    const l = load(a); if (l.source === null) die("his words cannot be read");
    const before = pieces(l.source).length, had = fold(l.source);
    const msgs = picked().filter((m) => !had.includes(fold(pieces(toSource(m.text, () => "x")).filter((p) => !p.startsWith("[he pasted")).join(" "))));
    if (!msgs.length) { console.log("nothing new to add"); return; }
    fs.appendFileSync(l.src, "\n" + render(msgs, path.dirname(l.src)));
    console.log(`${msgs.length} message(s) added\n`); show(fs.readFileSync(l.src, "utf8"), before);
  } else if (cmd === "pieces") { const l = load(a); l.source === null ? die("his words cannot be read") : show(l.source); }
  else if (cmd === "check") {
    const l = load(a), r = check(l.text, { ...l, final: argv.includes("--final") });
    r.faults.forEach((f) => console.log("FAIL: " + f));
    const n = (s) => r.rows.filter((x) => x.status === s).length;
    console.log(`${r.rows.length} asks from ${r.count} pieces: ${n("done")} done, ${n("open")} open, ${n("handed")} handed on, ${n("his")} his to decide`);
    if (r.faults.length) process.exitCode = 1; else console.log("ASKS OK");
  } else if (cmd === "brief") { const l = load(a); console.log(brief(l.text, l.source ?? die("his words cannot be read"), (b || "").split(",").filter(Boolean), a)); }
  else if (cmd === "brief-check") {
    const l = load(a), f = briefFaults(l.text, l.source ?? die("his words cannot be read"), fs.readFileSync(b, "utf8"));
    f.forEach((x) => console.log("FAIL: " + x)); if (f.length) process.exitCode = 1; else console.log("BRIEF OK");
  } else if (cmd === "judge") {
    const l = load(a), p = parse(l.text), r = p.rows.find((x) => x.id === b);
    if (b !== "LIST" && !r) die(`no row ${b}`);
    if (!["enough", "short"].includes(c) || !d || d.length < 10) die('judge <ASKS.md> <id|LIST> enough|short "<reason>"');
    l.verdicts[b] = { hash: b === "LIST" ? listHash(p, l.source) : rowHash(r), verdict: c, reason: d, ts: new Date().toISOString() };
    fs.writeFileSync(judgeFile(a), JSON.stringify(l.verdicts, null, 1) + "\n"); console.log(`JUDGED ${b} ${c}`);
  } else die("commands: messages, start, add, pieces, check, brief, brief-check, judge");
}
const real = (p) => { try { return fs.realpathSync(p); } catch { return p; } };
if (process.argv[1] && real(fileURLToPath(import.meta.url)) === real(process.argv[1])) {
  try { main(process.argv.slice(2)); } catch (e) { console.log("FAIL: " + e.message); process.exit(1); }
}
