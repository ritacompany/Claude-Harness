// Planted cases for hooks/kit-relay.mjs and the transcript backfill. Prints RELAY CASES OK.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const t = fs.mkdtempSync(path.join(os.tmpdir(), "relay-"));
let fails = 0;
const check = (name, ok) => { console.log((ok ? "pass  " : "FAIL  ") + name); if (!ok) fails++; };
const proj = path.join(t, "work", "proj"); fs.mkdirSync(proj, { recursive: true });
spawnSync("node", [path.join(repo, "kit/install.mjs"), proj], { encoding: "utf8" });
fs.writeFileSync(path.join(proj, ".claude/harness/workstreams.json"), JSON.stringify({ workstreams: [{ name: "essay", mode: "writing", paths: ["essays/**"], match: ["intro"], read_first: ["docs/AUDIENCE.md"] }] }));
fs.mkdirSync(path.join(proj, "docs"), { recursive: true }); fs.writeFileSync(path.join(proj, "docs/AUDIENCE.md"), "Readers.\n");
const state = path.join(t, "state");
const relay = (kind, input, opened) => spawnSync("node", [path.join(repo, "plugin/hooks/kit-relay.mjs"), kind], { input: JSON.stringify(input), encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: opened, HARNESS_STATE: state } });

// A chat opened in the home folder, so the repo's own hooks never loaded. His message went only to the transcript.
const home = path.join(t, "work");
const tr = path.join(t, "tr.jsonl");
const msg = "For the intro, the title is a question and it ends with Still open:";
fs.writeFileSync(tr, JSON.stringify({ type: "user", message: { content: msg } }) + "\n" + JSON.stringify({ type: "user", message: { content: "[SYSTEM NOTIFICATION - NOT USER INPUT] noise" } }) + "\n");
const S = "relay-sess-1";
const p = relay("prompt", { session_id: S, prompt: msg, cwd: home }, home);
check("a prompt from a chat outside any kit does nothing", p.status === 0 && !fs.existsSync(path.join(proj, ".claude/harness/words/essay.md")));
const w1 = relay("touch", { session_id: S, transcript_path: tr, tool_name: "Write", tool_input: { file_path: path.join(proj, "essays/intro.md") } }, home);
check("planted: the first change to the project from outside, with no read, is held", w1.status === 2 && w1.stderr.length < 600 && !/Kind of work/.test(w1.stderr));
check("from outside, the hold gives full paths", w1.stderr.includes(path.join(proj, "docs/AUDIENCE.md")));
const r1 = relay("read", { hook_event_name: "PostToolUse", session_id: S, transcript_path: tr, tool_name: "Read", tool_input: { file_path: path.join(proj, "essays/intro.md") } }, home);
const c1 = (() => { try { return JSON.parse(r1.stdout).hookSpecificOutput.additionalContext; } catch { return ""; } })();
check("a read from outside delivers the card, without a block", r1.status === 0 && /Kind of work: writing/.test(c1));
check("from outside, the files to open are given as full paths", c1.includes(path.join(proj, ".claude/harness/words/essay.md")));
check("his message is recovered from the transcript and handed over", c1.includes(msg));
check("it is filed in the project, verbatim, once", (fs.readFileSync(path.join(proj, ".claude/harness/words/essay.md"), "utf8").split(msg).length - 1) === 1);
check("system notifications in the transcript are not filed", !/SYSTEM NOTIFICATION/.test(fs.readFileSync(path.join(proj, ".claude/harness/words/essay.md"), "utf8")));
check("the source to read is given as a full path", c1.includes(path.join(proj, "docs/AUDIENCE.md") + "  (not opened"));
fs.appendFileSync(tr, JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "Read", input: { file_path: path.join(proj, "docs/AUDIENCE.md") } }] } }) + "\n");
check("the next change goes through", relay("touch", { session_id: S, transcript_path: tr, tool_name: "Write", tool_input: { file_path: path.join(proj, "essays/intro.md") } }, home).status === 0);
const msg2 = "make it shorter";
relay("prompt", { session_id: S, prompt: msg2, cwd: home }, home);
check("after touching the project, his next message from outside is filed there", fs.readFileSync(path.join(proj, ".claude/harness/words/essay.md"), "utf8").includes(msg2));
const b = relay("brief", { session_id: S, tool_name: "Agent", tool_input: { prompt: "Draft the intro in essays/intro.md" } }, home);
check("a brief from outside without his words is held", b.status === 2 && /without his words/.test(b.stderr));

// Opened in the project: the repo's hooks run, so the relay stands aside.
const inside = relay("touch", { session_id: "relay-sess-2", transcript_path: tr, tool_name: "Write", tool_input: { file_path: path.join(proj, "essays/intro.md") } }, proj);
check("a chat opened in the project is left to the repo's own hooks", inside.status === 0 && !inside.stderr);
// No kit anywhere: nothing.
const none = relay("touch", { session_id: "relay-sess-3", tool_name: "Write", tool_input: { file_path: path.join(t, "elsewhere.md") } }, home);
check("a file in no kit project is never held", none.status === 0);
// Duplicate delivery of the same message (repo hook and relay both) is filed once.
const words = path.join(proj, ".claude/harness/hooks/words.mjs");
for (let k = 0; k < 2; k++) spawnSync("node", [words], { input: JSON.stringify({ session_id: "relay-sess-4", prompt: "the intro needs a question title" }), encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: proj } });
check("the same message delivered twice is filed once", fs.readFileSync(path.join(proj, ".claude/harness/words/essay.md"), "utf8").split("the intro needs a question title").length === 2);
// Garbage input never fails a turn.
check("unreadable input passes", spawnSync("node", [path.join(repo, "plugin/hooks/kit-relay.mjs"), "touch"], { input: "not json", encoding: "utf8" }).status === 0);

fs.rmSync(t, { recursive: true, force: true });
if (fails) { console.log(`${fails} failed`); process.exit(1); }
console.log("RELAY CASES OK");
