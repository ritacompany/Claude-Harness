// PreToolUse hook: holds the FLORA rule in CLAUDE.md. FLORA costs him money and is his own space.
//   1. He has not typed the word FLORA in this chat: the call is refused.
//   2. He has: the call waits for his click on a prompt. Claude cannot answer that prompt.
//   3. Once a FLORA call he allowed has run, plain reads go through until he next mentions FLORA.
//      Anything that is not a plain read (generate, run, create, edit, share) asks every time.
// Mentioning FLORA is not permission, only what lets the prompt appear, so "stop using my FLORA"
// never opens it. It also covers FLORA reached by a shell command, a web fetch or an app widget.
// Anything it cannot read or does not understand is refused.
import fs from "node:fs";

function decide(permissionDecision, permissionDecisionReason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision, permissionDecisionReason } }));
  process.exit(0);
}
const isFlora = name => /^mcp__.*flora/i.test(name);
const READ = /^flora_(get|list|view|discover|search)_/i;

let input;
try { input = JSON.parse(fs.readFileSync(0, "utf8")); } catch { decide("deny", "FLORA gate: the call could not be read, so it was refused."); }
const tool = String(input.tool_name || "");
const args = input.tool_input || {};
const direct = isFlora(tool);
if (!direct) {
  const text = tool === "Bash" ? String(args.command || "") : tool === "WebFetch" ? String(args.url || "") : JSON.stringify(args);
  const reaches = tool === "Bash" ? /\bflora\.ai\b/i.test(text) && /\b(curl|wget|fetch|https?:|requests|urllib)/i.test(text)
    : tool === "WebFetch" ? /\bflora\.ai\b/i.test(text) : /flora/i.test(text);
  if (!reaches) process.exit(0);
}

let rows = [];
try {
  rows = fs.readFileSync(input.transcript_path, "utf8").split("\n").flatMap(l => { try { return l.trim() ? [JSON.parse(l)] : []; } catch { return []; } });
} catch {}
const content = r => (r.message || {}).content;
const hasOrigin = rows.some(r => r && r.origin && typeof r.origin === "object");
function typedText(r) {
  if (!r || r.type !== "user" || r.isSidechain || r.isMeta || r.isCompactSummary) return "";
  if (hasOrigin && (r.origin || {}).kind !== "human") return "";
  const c = content(r);
  if (Array.isArray(c) && c.some(b => b && b.type === "tool_result")) return "";
  const t = typeof c === "string" ? c : Array.isArray(c) ? c.filter(b => b && b.type === "text").map(b => b.text || "").join("\n") : "";
  // Text the app or a paste put in his message is not his asking.
  return t.replace(/<(system-reminder|pasted_content|task-notification)\b[\s\S]*?<\/\1[^>]*>/g, "");
}
let asked = -1;
rows.forEach((r, i) => { if (/\bflora\b/i.test(typedText(r))) asked = i; });
if (asked < 0) decide("deny", "FLORA is off in this chat. He has not asked for it here, so do not open, read, run or generate anything in FLORA, by this tool or any other way, and do not ask an agent to. Carry on without it. If the work truly needs FLORA, say what for and let him ask.");

const op = tool.split("__").pop();
if (direct && READ.test(op)) {
  const calls = new Set();
  let allowed = false;
  for (const r of rows.slice(asked + 1)) for (const b of Array.isArray(content(r)) ? content(r) : []) {
    if (!b) continue;
    if (b.type === "tool_use" && isFlora(String(b.name || ""))) calls.add(b.id);
    if (b.type === "tool_result" && calls.has(b.tool_use_id) && !b.is_error) allowed = true;
  }
  if (allowed) process.exit(0);
  decide("ask", "Claude wants to look inside your FLORA (" + op + "). Allowing it lets Claude keep reading there until you next mention FLORA. Nothing is generated or changed by this.");
}
decide("ask", "Claude wants to use your FLORA (" + (direct ? op : tool) + "). This can change your work or use up your FLORA balance. Only allow it if you asked for it and, for a generation, Claude has said what it will make.");
