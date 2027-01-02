// Puts the kit into a project repo, where every session reaches it: on a computer and in the cloud.
//   node kit/install.mjs <project dir>
// Copies hooks, lib, modes and bin to <project>/.claude/harness/, keeps an existing workstreams.json
// and words/, adds its hooks to <project>/.claude/settings.json without touching its other
// keys or hooks (backup first, no duplicates on a second run). Prints KIT INSTALLED.
// Hooks are read when a chat starts, so the kit works from the next new chat in that project.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const proj = path.resolve(process.argv[2] || ".");
if (!fs.existsSync(proj)) { console.error("FAIL: no folder " + proj); process.exit(1); }
const dest = path.join(proj, ".claude", "harness");

for (const d of ["hooks", "lib", "modes", "bin"]) {
  fs.mkdirSync(path.join(dest, d), { recursive: true });
  for (const f of fs.readdirSync(path.join(here, d))) {
    const to = path.join(dest, d, f);
    // A project may rewrite a mode card for itself; keep its own copy.
    if (d === "modes" && fs.existsSync(to) && fs.readFileSync(to, "utf8") !== fs.readFileSync(path.join(here, d, f), "utf8")) { console.log("kept project's own card: " + f); continue; }
    fs.copyFileSync(path.join(here, d, f), to);
  }
}
const cfg = path.join(dest, "workstreams.json");
if (!fs.existsSync(cfg)) fs.copyFileSync(path.join(here, "workstreams.example.json"), cfg);
fs.mkdirSync(path.join(dest, "words"), { recursive: true });
fs.writeFileSync(path.join(dest, ".gitignore"), "state/\n");

const sp = path.join(proj, ".claude", "settings.json");
let s = {};
if (fs.existsSync(sp)) {
  s = JSON.parse(fs.readFileSync(sp, "utf8"));
  fs.copyFileSync(sp, sp + ".before-kit-" + new Date().toISOString().slice(0, 10));
}
s.hooks = s.hooks || {};
const cmd = f => `node "$CLAUDE_PROJECT_DIR/.claude/harness/hooks/${f}"`;
const want = [
  ["UserPromptSubmit", null, "words.mjs"],
  ["PreToolUse", "Write|Edit|MultiEdit|NotebookEdit", "first-touch.mjs"],
  ["PostToolUse", "Read", "first-touch.mjs"],
  ["PreToolUse", "Agent|Task|Workflow|SendMessage|mcp__claude-code-remote__create_session|mcp__claude-code-remote__send_message", "brief.mjs"],
];
let added = 0;
for (const [ev, matcher, file] of want) {
  const list = (s.hooks[ev] = s.hooks[ev] || []);
  if (list.some(e => (e.hooks || []).some(h => String(h.command).includes(".claude/harness/hooks/" + file)))) continue;
  const entry = { hooks: [{ type: "command", command: cmd(file), timeout: 10 }] };
  if (matcher) entry.matcher = matcher;
  list.push(entry); added++;
}
fs.mkdirSync(path.dirname(sp), { recursive: true });
fs.writeFileSync(sp, JSON.stringify(s, null, 1) + "\n");
console.log(`hooks added: ${added}`);
console.log("Edit .claude/harness/workstreams.json to name this project's workstreams.");
console.log("The kit works from the next new chat in this project; a chat already open keeps the hooks it started with.");
console.log("KIT INSTALLED");
