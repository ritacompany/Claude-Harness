// Shared by the kit's hooks. Everything a hook needs to know lives in the project repo, under
// .claude/harness/, so it works on a computer and in cloud sessions alike (cloud sessions run only
// the hooks a repo carries; hooks in ~/.claude do not run there).
//
//   .claude/harness/workstreams.json   which folders belong to which piece of work, and its kind
//   .claude/harness/words/<name>.md    his messages about that work, verbatim, kept in git
//   .claude/harness/modes/<mode>.md    how each kind of work is done well (writing, story, build, design, research)
//   .claude/harness/state/             per chat state, not kept in git
import fs from "node:fs";
import path from "node:path";

export const MODES = ["writing", "story", "build", "design", "research"];
export const BLOCK_CAP = 3; // a hook never blocks the same thing more than this in one chat

export function readInput() {
  try { return JSON.parse(fs.readFileSync(0, "utf8") || "{}"); } catch { return {}; }
}

export function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
}

export function paths(proj) {
  const base = path.join(proj, ".claude", "harness");
  return {
    base,
    config: path.join(base, "workstreams.json"),
    words: path.join(base, "words"),
    modes: path.join(base, "modes"),
    state: path.join(base, "state"),
  };
}

export function loadConfig(proj) {
  try {
    const c = JSON.parse(fs.readFileSync(paths(proj).config, "utf8"));
    const list = (c.workstreams || []).filter(w => w && w.name && w.mode);
    return { workstreams: list };
  } catch { return { workstreams: [] }; }
}

// Glob to RegExp: ** any depth, * within a folder, {a,b} alternatives.
export function globRe(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i];
    if (ch === "*" && glob[i + 1] === "*") { re += ".*"; i++; if (glob[i + 1] === "/") i++; }
    else if (ch === "*") re += "[^/]*";
    else if (ch === "?") re += "[^/]";
    else if (ch === "{") { const end = glob.indexOf("}", i); re += "(" + glob.slice(i + 1, end).split(",").map(s => s.replace(/[.+^$()|[\]\\]/g, "\\$&")).join("|") + ")"; i = end; }
    else re += ch.replace(/[.+^$()|[\]\\]/g, "\\$&");
  }
  return new RegExp("^" + re + "$");
}

export function rel(proj, file) {
  if (!file) return "";
  const abs = path.isAbsolute(file) ? file : path.join(proj, file);
  return path.relative(proj, abs).split(path.sep).join("/");
}

export function workstreamForFile(cfg, relPath) {
  if (!relPath || relPath.startsWith("..")) return null;
  if (relPath.startsWith(".claude/harness/")) return null;
  return cfg.workstreams.find(w => (w.paths || []).some(g => globRe(g).test(relPath))) || null;
}

const words = t => String(t).toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

// Which workstreams a piece of text is about: its name, a match keyword or one of its folders.
export function workstreamsInText(cfg, text) {
  const ws = new Set(words(text));
  const lower = String(text).toLowerCase();
  return cfg.workstreams.filter(w => {
    // A short name such as "app" is an everyday word, so it counts only when listed in match.
    const keys = [...(w.name.length >= 4 ? [w.name] : []), ...(w.match || [])].map(k => String(k).toLowerCase());
    if (keys.some(k => k.includes(" ") ? lower.includes(k) : ws.has(k))) return true;
    return namedByPath(w, text);
  });
}

// A workstream's folder written out in the text ("essays/intro.md"), not a word that happens to contain it.
export function namedByPath(w, text) {
  return (w.paths || []).some(g => {
    const stem = g.split(/[*{?]/)[0].replace(/\/$/, "").toLowerCase();
    if (stem.length < 2) return false;
    return new RegExp("(^|[\\s`'\"(/])" + stem.replace(/[.+^$()|[\]\\]/g, "\\$&") + "/").test(String(text).toLowerCase());
  });
}

// His typed words, with anything the system added taken out. Empty means not his words.
export function cleanPrompt(p) {
  let t = String(p || "");
  t = t.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "");
  t = t.replace(/<command-(name|message|args)>[\s\S]*?<\/command-\1>/g, "");
  t = t.trim();
  // Messages the system or another agent put in the chat are not his words.
  if (/^\[SYSTEM NOTIFICATION/i.test(t) || /^\[Subagent hand-back\]/i.test(t)) return "";
  if (/^<(task-notification|webhook-payload|child-session-event|agent-message|tools-used-before-summary|local-command-stdout|bash-stdout)\b/.test(t)) return "";
  return t;
}

export function readEntries(file) {
  if (!fs.existsSync(file)) return [];
  const text = fs.readFileSync(file, "utf8");
  const out = [];
  const re = /^## (\S+) session (\S+)\n([\s\S]*?)(?=^## \S+ session \S+\n|(?![\s\S]))/gm;
  for (const m of text.matchAll(re)) out.push({ ts: m[1], session: m[2], text: m[3].trim() });
  return out;
}

export function appendEntry(file, session, text, ts = new Date().toISOString().slice(0, 16) + "Z") {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // The same message can arrive twice (the repo's hook and the computer's relay); keep it once.
  if (readEntries(file).some(e => e.session === session && e.text === String(text).trim())) return false;
  if (!fs.existsSync(file)) fs.writeFileSync(file, `# His words: ${path.basename(file, ".md")}\n\nCopied by the kit's prompt hook, verbatim. Never edited by hand.\n\n`);
  fs.appendFileSync(file, `## ${ts} session ${session}\n${String(text).trim()}\n\n`);
  return true;
}

// His typed messages in a chat, read from its transcript, oldest first. Used when the prompt hook
// did not run for a message (the chat was opened in another folder, or the kit arrived mid chat).
export function typedMessages(transcriptPath) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return [];
  const rows = [];
  for (const line of fs.readFileSync(transcriptPath, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try { rows.push(JSON.parse(line)); } catch {}
  }
  const hasOrigin = rows.some(r => r && r.origin && typeof r.origin === "object");
  const out = [];
  for (const r of rows) {
    if (!r || r.type !== "user" || r.isSidechain || r.isMeta) continue;
    if (hasOrigin && (r.origin || {}).kind !== "human") continue;
    const c = (r.message || {}).content;
    let t = "";
    if (typeof c === "string") t = c;
    else if (Array.isArray(c) && !c.some(b => b && b.type === "tool_result")) t = c.filter(b => b && b.type === "text").map(b => b.text || "").join("\n");
    t = cleanPrompt(t);
    if (t) out.push(t);
  }
  return out;
}

export function wordsFile(proj, name) { return path.join(paths(proj).words, name + ".md"); }

export function loadState(proj, session) {
  try { return JSON.parse(fs.readFileSync(path.join(paths(proj).state, session + ".json"), "utf8")); }
  catch { return { active: null, delivered: {}, blocks: {} }; }
}
export function saveState(proj, session, st) {
  const dir = paths(proj).state;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, session + ".json"), JSON.stringify(st, null, 1));
}

export function log(proj, row) {
  try {
    const dir = paths(proj).state;
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, "log.jsonl"), JSON.stringify({ ts: new Date().toISOString(), ...row }) + "\n");
  } catch {}
}

// Files this chat has opened: Read calls, and paths named in shell commands (cat, sed, head and the like).
export function filesSeen(transcriptPath, proj) {
  const seen = new Set();
  const bash = [];
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return { seen, bash, readable: false };
  for (const line of fs.readFileSync(transcriptPath, "utf8").split("\n")) {
    if (!line.includes("tool_use")) continue;
    let r; try { r = JSON.parse(line); } catch { continue; }
    const c = (r.message || {}).content;
    if (!Array.isArray(c)) continue;
    for (const b of c) {
      if (!b || b.type !== "tool_use" || !b.input) continue;
      if (b.input.file_path) seen.add(rel(proj, b.input.file_path));
      if (b.name === "Bash" && b.input.command) bash.push(b.input.command);
    }
  }
  return { seen, bash, readable: true };
}

export function wasRead(file, seen) {
  if (seen.seen.has(file)) return true;
  return seen.bash.some(cmd => cmd.includes(file) && /\b(cat|sed|head|tail|less|more|bat|nl|awk)\b/.test(cmd));
}

export function modeCard(proj, mode) {
  try { return fs.readFileSync(path.join(paths(proj).modes, mode + ".md"), "utf8").trim(); }
  catch { return `(no card for mode "${mode}")`; }
}

// His words for a workstream, this chat's in full, then earlier ones newest first within a budget.
export function wordsFor(proj, w, session, budget = 8000) {
  const all = readEntries(wordsFile(proj, w.name));
  const unfiled = readEntries(wordsFile(proj, "_unfiled")).filter(e => e.session === session);
  const mine = [...all.filter(e => e.session === session), ...unfiled.filter(u => !all.some(e => e.session === session && e.text === u.text))];
  const earlier = all.filter(e => e.session !== session).reverse();
  const shown = []; let used = 0; let left = 0;
  for (const e of earlier) { if (used + e.text.length <= budget) { shown.push(e); used += e.text.length; } else left++; }
  const extra = mine.length - all.filter(e => e.session === session).length;
  return { mine, earlier: shown, left, total: all.length + extra };
}

export function fingerprint(proj, w, session) {
  const f = wordsFor(proj, w, session, 0);
  return `${f.total}:${f.mine.length}`;
}

export function renderWords(proj, w, session) {
  const f = wordsFor(proj, w, session);
  const file = rel(proj, wordsFile(proj, w.name));
  const out = [];
  if (f.mine.length) {
    out.push("His words in this chat, verbatim:");
    for (const e of f.mine) out.push(`> [${e.ts}] ` + e.text.replace(/\n/g, "\n> "));
  }
  if (f.earlier.length) {
    out.push("", "His words from earlier chats, newest first:");
    for (const e of f.earlier) out.push(`> [${e.ts}] ` + e.text.replace(/\n/g, "\n> "));
  }
  if (f.left) out.push("", `${f.left} older messages are in ${file}; read them before you settle structure or direction.`);
  if (!f.mine.length && !f.earlier.length) out.push(`No words of his are filed for ${w.name} yet (${file}).`);
  return out.join("\n");
}
