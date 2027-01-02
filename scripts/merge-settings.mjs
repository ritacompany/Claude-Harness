// Adds the harness hooks and status line to a Claude settings file without touching anything else.
// Usage: node merge-settings.mjs <settings.json>
// Idempotent: harness entries are recognised by "claude-harness" in their command and replaced.
// A status line of his own keeps running: the harness one runs it and adds the weekly figure.
import fs from "node:fs";
import path from "node:path";
const file = process.argv[2];
let s = {};
if (fs.existsSync(file)) {
  const raw = fs.readFileSync(file, "utf8").trim();
  if (raw) s = JSON.parse(raw);
}
const H = '"$HOME/.claude/claude-harness';
const ours = {
  UserPromptSubmit: [{ hooks: [
    { type: "command", command: `bash ${H}/hooks/usage-guard.sh" prompt` },
    { type: "command", command: `node ${H}/plugin/hooks/kit-relay.mjs" prompt`, timeout: 10 },
    { type: "command", command: `node ${H}/hooks/assess-sent.mjs"`, timeout: 5 },
    { type: "command", command: `node ${H}/hooks/miss-nothing.mjs"`, timeout: 5 },
  ] }],
  PreToolUse: [
    { matcher: "Agent|Task|Workflow", hooks: [{ type: "command", command: `bash ${H}/hooks/usage-guard.sh" tool` }] },
    // The project kit, for chats opened outside the project that carries it (kit-relay.mjs).
    { matcher: "Write|Edit|MultiEdit|NotebookEdit", hooks: [{ type: "command", command: `node ${H}/plugin/hooks/kit-relay.mjs" touch`, timeout: 10 }] },
    { matcher: "Agent|Task|Workflow|SendMessage", hooks: [{ type: "command", command: `node ${H}/plugin/hooks/kit-relay.mjs" brief`, timeout: 10 }] },
    // The FLORA rule. The first entry fails shut: if the gate cannot run, FLORA stays closed.
    { matcher: "mcp__.*[Ff][Ll][Oo][Rr][Aa].*", hooks: [{ type: "command", command: `node ${H}/flora-gate/hooks/flora-gate.mjs" || exit 2`, timeout: 10, onFailure: "block" }] },
    { matcher: "Bash|WebFetch|mcp__apps__call_widget_tool", hooks: [{ type: "command", command: `node ${H}/flora-gate/hooks/flora-gate.mjs"`, timeout: 10 }] },
  ],
  // Reading a file in a project's workstream brings its card before any change is composed.
  PostToolUse: [{ matcher: "Read", hooks: [{ type: "command", command: `node ${H}/plugin/hooks/kit-relay.mjs" read`, timeout: 10 }] }],
  SessionStart: [{ matcher: "startup", hooks: [{ type: "command", command: `bash ${H}/hooks/auto-update.sh"` }] }],
  Stop: [{ hooks: [
    { type: "command", command: `node ${H}/hooks/turn-check.mjs"` },
    { type: "command", command: `bash ${H}/hooks/unlazy-stop.sh"` },
  ] }],
};
s.hooks ??= {};
for (const [event, entries] of Object.entries(ours)) {
  const kept = (s.hooks[event] ?? []).filter(e => !(e.hooks ?? []).some(h => String(h.command ?? "").includes("claude-harness")));
  s.hooks[event] = [...kept, ...entries];
}
// The usage guard reads the weekly figure the harness status line saves, so ours must run. A status
// line of his own is kept: its command is saved and ours runs it first and shows its output.
const ourStatus = `bash ${H}/statusline/usage-statusline.sh"`;
let statusNote = "added";
const current = s.statusLine && s.statusLine.command;
if (current && !String(current).includes("claude-harness")) {
  const stateDir = path.join(path.dirname(path.resolve(file)), "state");
  fs.mkdirSync(stateDir, { recursive: true });
  fs.writeFileSync(path.join(stateDir, "statusline-wrapped.json"), JSON.stringify({ command: current }) + "\n");
  statusNote = "yours kept and shown first, with weekly usage added";
} else if (current) {
  statusNote = "already set";
}
s.statusLine = { ...(s.statusLine || {}), type: "command", command: ourStatus };
fs.writeFileSync(file, JSON.stringify(s, null, 2) + "\n");
console.log(`settings: harness hooks set, status line ${statusNote}`);
