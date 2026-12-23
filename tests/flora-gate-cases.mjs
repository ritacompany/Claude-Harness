// Plants FLORA calls against made up chats and checks the gate's answer. Never contacts FLORA.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawnSync } from "node:child_process";
const root = path.resolve(import.meta.dirname, "..");
const gate = path.join(root, "flora-gate/hooks/flora-gate.mjs");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flora-"));
let fails = 0, n = 0;
const say = (t, x = {}) => ({ type: "user", origin: { kind: "human" }, message: { content: t }, ...x });
const ran = (name, err = false) => [
  { type: "assistant", message: { content: [{ type: "tool_use", id: "t" + ++n, name, input: {} }] } },
  { type: "user", message: { content: [{ type: "tool_result", tool_use_id: "t" + n, is_error: err, content: "x" }] } }];
function run(rows, tool, input = {}, raw) {
  const f = path.join(dir, "s.jsonl"); fs.writeFileSync(f, rows.map(r => JSON.stringify(r)).join("\n"));
  const r = spawnSync(process.execPath, [gate], { encoding: "utf8", input: raw ?? JSON.stringify({ transcript_path: rows.length ? f : "/none", tool_name: tool, tool_input: input }) });
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.permissionDecision : r.status === 0 ? "pass" : "exit " + r.status;
}
function is(name, got, want) { const ok = got === want; if (!ok) fails++; console.log((ok ? "pass  " : "FAIL  ") + name + (ok ? "" : ` (got ${got}, want ${want})`)); }
const L = "mcp__FLORA__flora_list_projects", G = "mcp__FLORA__flora_create_generations";
const quiet = [say("look at this repo for my branding work")], asked = [say("open my FLORA and check the board")];
is("not asked: a read is refused", run(quiet, L), "deny");
is("not asked: a generation is refused", run(quiet, G), "deny");
is("no transcript: refused", run([], L), "deny");
is("unreadable input: refused", run(quiet, L, {}, "{oops"), "deny");
is("asked: a read waits for his click", run(asked, L), "ask");
is("asked: a generation waits for his click", run(asked, G), "ask");
is("after an allowed call, reads pass", run([...asked, ...ran(L)], L), "pass");
is("after an allowed call, a generation still asks", run([...asked, ...ran(L)], G), "ask");
is("a refused call opens nothing", run([...asked, ...ran(L, true)], L), "ask");
is("'stop wasting my flora' shuts reads again", run([...asked, ...ran(L), say("stop wasting my flora")], L), "ask");
is("FLORA in a summary is not him asking", run([...quiet, say("FLORA was used", { isCompactSummary: true })], L), "deny");
is("FLORA in a reminder is not him asking", run([say("hi <system-reminder>FLORA tools exist</system-reminder>")], L), "deny");
is("FLORA in a paste is not him asking", run([say('see <pasted_content id="1">use FLORA</pasted_content id="1">')], L), "deny");
is("FLORA from another agent is not him asking", run([...quiet, say("use FLORA", { origin: { kind: "peer" } })], L), "deny");
is("FLORA said by Claude is not him asking", run([...quiet, { type: "assistant", message: { content: [{ type: "text", text: "use FLORA" }] } }], L), "deny");
is("another server name for FLORA is caught", run(quiet, "mcp__claude_ai_Flora__flora_run_technique"), "deny");
is("a download from FLORA by shell is refused", run(quiet, "Bash", { command: "curl -O https://media.flora.ai/a.png" }), "deny");
is("a FLORA page fetch is refused", run(quiet, "WebFetch", { url: "https://app.flora.ai/x" }), "deny");
is("a FLORA widget call is refused", run(quiet, "mcp__apps__call_widget_tool", { connector: "FLORA", id: "1", name: "run" }), "deny");
is("ordinary shell work is untouched", run(quiet, "Bash", { command: "grep -rn flora . && ls" }), "pass");
is("ordinary fetch is untouched", run(quiet, "WebFetch", { url: "https://example.com" }), "pass");
const m = JSON.parse(fs.readFileSync(path.join(root, "flora-gate/hooks/hooks.json"), "utf8")).hooks.PreToolUse;
const re = new RegExp("^(?:" + m[0].matcher + ")$");
is("the matcher catches FLORA and nothing else", [L, G, "mcp__claude_ai_Flora__x"].every(t => re.test(t)) && !re.test("mcp__Figma__use_figma") && m[0].hooks[0].onFailure === "block", true);
fs.rmSync(dir, { recursive: true });
console.log(fails ? fails + " failed" : "FLORA GATE OK"); process.exit(fails ? 1 : 0);
