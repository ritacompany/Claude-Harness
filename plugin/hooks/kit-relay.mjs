// Computer only, installed by install.sh into ~/.claude/settings.json. A project's kit hooks run
// only when Claude is opened in that project's folder. When a chat is opened somewhere else (the
// home folder, a parent folder, another repo) and works on a project that carries the kit, this
// runs that project's kit hook for it, so his words and the card still arrive.
//   node kit-relay.mjs prompt|touch|read|brief (reads the hook's input on stdin)
// It does nothing when the chat was opened in the kit's own project (the repo's hooks run there),
// or when no kit is found. It never fails a turn on its own account.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const kind = process.argv[2];
const raw = fs.readFileSync(0, "utf8");
let input = {};
try { input = JSON.parse(raw || "{}"); } catch { process.exit(0); }
const opened = path.resolve(process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd());
const stateFile = path.join(process.env.HARNESS_STATE || path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude"), "state"), "kit-relay.json");
const session = String(input.session_id || "unknown");

function kitRoot(start) {
  let d = path.resolve(start);
  for (;;) {
    if (fs.existsSync(path.join(d, ".claude", "harness", "workstreams.json"))) return d;
    const up = path.dirname(d);
    if (up === d) return null;
    d = up;
  }
}
function readState() { try { return JSON.parse(fs.readFileSync(stateFile, "utf8")); } catch { return {}; } }
function remember(root) {
  try {
    const st = readState(); st[session] = root;
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify(st));
  } catch {}
}

let root = null;
if (kind === "touch" || kind === "read") {
  const f = (input.tool_input || {}).file_path || (input.tool_input || {}).notebook_path;
  if (f) root = kitRoot(path.dirname(path.resolve(opened, f)));
} else {
  root = kitRoot(opened) || readState()[session] || null;
}
if (!root || path.resolve(root) === opened) process.exit(0);
if (kind === "touch") remember(root);

const hook = { prompt: "words.mjs", touch: "first-touch.mjs", read: "first-touch.mjs", brief: "brief.mjs" }[kind];
const file = path.join(root, ".claude", "harness", "hooks", hook || "");
if (!hook || !fs.existsSync(file)) process.exit(0);
const r = spawnSync(process.execPath, [file], { input: raw, encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: root, KIT_OPENED: opened }, timeout: 9000 });
if (r.stdout) process.stdout.write(r.stdout);
if (r.stderr) process.stderr.write(r.stderr);
process.exit(r.status === 2 ? 2 : 0);
