// Planted cases for the project kit (kit/). Prints KIT CASES OK when every case passes.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const t = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
let fails = 0;
const check = (name, ok) => { console.log((ok ? "pass  " : "FAIL  ") + name); if (!ok) fails++; };

// A project with hooks of its own, which must survive.
fs.mkdirSync(path.join(t, ".claude"), { recursive: true });
fs.writeFileSync(path.join(t, ".claude", "settings.json"), JSON.stringify({ outputStyle: "Concise", hooks: { Stop: [{ hooks: [{ type: "command", command: "echo mine" }] }], PreToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: "echo guard" }] }] } }));
const i1 = spawnSync("node", [path.join(repo, "kit/install.mjs"), t], { encoding: "utf8" });
const i2 = spawnSync("node", [path.join(repo, "kit/install.mjs"), t], { encoding: "utf8" });
const s = JSON.parse(fs.readFileSync(path.join(t, ".claude/settings.json"), "utf8"));
check("installer prints KIT INSTALLED", /KIT INSTALLED/.test(i1.stdout) && /KIT INSTALLED/.test(i2.stdout));
check("the project's own keys and hooks are kept", s.outputStyle === "Concise" && s.hooks.Stop[0].hooks[0].command === "echo mine" && s.hooks.PreToolUse[0].hooks[0].command === "echo guard");
const cmds = JSON.stringify(s.hooks);
check("a second install adds no duplicates", (cmds.match(/words\.mjs/g) || []).length === 1 && (cmds.match(/first-touch\.mjs/g) || []).length === 2 && (cmds.match(/brief\.mjs/g) || []).length === 1);
check("settings were backed up first", fs.readdirSync(path.join(t, ".claude")).some(f => f.startsWith("settings.json.before-kit-")));
check("the second run says it added nothing", /hooks added: 0/.test(i2.stdout));

// Two workstreams of different kinds.
fs.mkdirSync(path.join(t, "docs"), { recursive: true });
fs.writeFileSync(path.join(t, "docs/AUDIENCE.md"), "Hiring managers.\n");
fs.writeFileSync(path.join(t, ".claude/harness/workstreams.json"), JSON.stringify({ workstreams: [
  { name: "essay", mode: "writing", paths: ["essays/**"], match: ["intro"], read_first: ["docs/AUDIENCE.md"] },
  { name: "app", mode: "build", paths: ["app/**"], match: ["counter"] },
] }));
const env = { ...process.env, CLAUDE_PROJECT_DIR: t };
const hook = (f, input) => spawnSync("node", [path.join(t, ".claude/harness/hooks", f)], { input: JSON.stringify(input), encoding: "utf8", env });
const tr = path.join(t, "transcript.jsonl");
fs.writeFileSync(tr, "");
const readTool = file => fs.appendFileSync(tr, JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "Read", input: { file_path: path.join(t, file) } }] } }) + "\n");
const S = "sess-aaaaaaa";
const write = (file, session = S) => hook("first-touch.mjs", { session_id: session, transcript_path: tr, tool_name: "Write", tool_input: { file_path: path.join(t, file), content: "x" } });
const words = (p, session = S) => hook("words.mjs", { session_id: session, prompt: p });
const essayWords = () => fs.existsSync(path.join(t, ".claude/harness/words/essay.md")) ? fs.readFileSync(path.join(t, ".claude/harness/words/essay.md"), "utf8") : "";

// Filing his words.
const msg1 = "For the essay, the title has to be a question and it ends with a line starting Still open:";
words(msg1);
check("a message naming a workstream is filed there verbatim", essayWords().includes(msg1));
words("<system-reminder>noise</system-reminder>[SYSTEM NOTIFICATION - NOT USER INPUT] something");
words('<agent-message from="abc">\n[Subagent hand-back] The text below is the final report of a subagent\n</agent-message>');
check("a subagent's report is not filed as his words", !fs.readdirSync(path.join(t, ".claude/harness/words")).some(f => fs.readFileSync(path.join(t, ".claude/harness/words", f), "utf8").includes("Subagent hand-back")));
check("system notifications are not filed as his words", !/SYSTEM NOTIFICATION/.test(fs.readdirSync(path.join(t, ".claude/harness/words")).map(f => fs.readFileSync(path.join(t, ".claude/harness/words", f), "utf8")).join("")));
words("keep it under 150 words please");
check("a message naming nothing, before any work, goes to _unfiled", fs.readFileSync(path.join(t, ".claude/harness/words/_unfiled.md"), "utf8").includes("keep it under 150 words please"));

// Delivery at the first change: the card arrives with a read, before the change is composed. The write
// is the backstop and its hold is short. (Before 19 Dec the card came inside the hold.)
const read = (file, session = S, trp = tr) => hook("first-touch.mjs", { hook_event_name: "PostToolUse", session_id: session, transcript_path: trp, tool_name: "Read", tool_input: { file_path: path.join(t, file) } });
const ctx = r => { try { return JSON.parse(r.stdout).hookSpecificOutput.additionalContext || ""; } catch { return ""; } };
const w0 = write("README.md");
check("a change outside every workstream is never held", w0.status === 0);
check("reading a file outside every workstream brings nothing", read("README.md").stdout === "");
readTool("docs/AUDIENCE.md".replace("AUDIENCE", "NOTHING"));
const w1 = write("essays/intro.md");
check("planted: a first change with no read before it is still held", w1.status === 2);
check("the hold is short and resends neither the card nor his words", w1.stderr.length < 400 && !/Kind of work/.test(w1.stderr) && !w1.stderr.includes(msg1) && /Read essays\/intro\.md|Read docs\/AUDIENCE\.md/.test(w1.stderr));
check("the hold names the unread source", /not opened in this chat yet: docs\/AUDIENCE\.md/.test(w1.stderr));
const r1 = read("essays/intro.md");
check("reading a workstream file delivers the writing card, without a block", r1.status === 0 && /Kind of work: writing/.test(ctx(r1)) && /Name the reader/.test(ctx(r1)));
check("the read carries his words verbatim, this chat's unfiled ones too", ctx(r1).includes(msg1) && ctx(r1).includes("keep it under 150 words please"));
check("the read names the unread source", /docs\/AUDIENCE\.md  \(not opened/.test(ctx(r1)));
check("a second read with nothing new brings nothing", read("essays/intro.md").stdout === "");
const w2 = write("essays/intro.md");
check("planted: a source still unread keeps the change held", w2.status === 2 && /docs\/AUDIENCE\.md/.test(w2.stderr) && !/Held:/.test(w2.stderr));
readTool("docs/AUDIENCE.md");
const w3 = write("essays/intro.md");
check("once the card has arrived and the source is read the change goes through", w3.status === 0);
check("words moved from _unfiled do not count as new", write("essays/intro.md").status === 0);
check("later changes go through with nothing new", write("essays/intro.md").status === 0);

// New words while working: filed to the active workstream, card back in view with them at the prompt,
// so the next change is not held to hand them over again.
const msg2 = "actually make the opening about the scheduler, not about me";
const p2 = words(msg2);
check("a new message while working is filed to the active workstream", essayWords().includes(msg2));
check("the prompt hook puts the card back in view", /Working in essay \(writing\)/.test(p2.stdout));
check("the next change goes straight through: his new words came with the prompt", write("essays/intro.md").status === 0);
// Words filed from somewhere else (another chat) still hold the change until a read hands them over.
words("for the essay, the second paragraph names the scheduler", "sess-other00");
const w5 = write("essays/intro.md");
check("planted: words from another chat still hold the change", w5.status === 2 && /something new/.test(w5.stderr));
const r5 = read("essays/intro.md");
check("a read hands them over", ctx(r5).includes("the second paragraph names the scheduler"));
check("then the change goes through", write("essays/intro.md").status === 0);

// A different kind of work gets its own card.
const b0 = write("app/index.html");
check("planted: a build workstream's first change is held", b0.status === 2);
const b1 = read("app/index.html");
check("a build workstream gets the build card on read", /Kind of work: build/.test(ctx(b1)) && /tool-defaults/.test(ctx(b1)));

// Words from an earlier chat reach a new chat.
const S2 = "sess-bbbbbbb";
const n1 = read("essays/intro.md", S2);
check("a new chat gets his words from earlier chats on read", n1.status === 0 && ctx(n1).includes(msg1) && /earlier chats/.test(ctx(n1)));
const rf = read("docs/AUDIENCE.md", "sess-gggggggg");
check("reading a read_first source delivers its workstream's card", /Kind of work: writing/.test(ctx(rf)));

// Unfiled words handed to the first workstream do not cause a second hold.
const S4 = "sess-fffffff";
words("short and plain, no jargon", S4);
check("the first read moves this chat's unfiled words", ctx(read("essays/intro.md", S4)).includes("short and plain, no jargon") && essayWords().includes("short and plain, no jargon"));
check("and the next change goes straight through", write("essays/intro.md", S4).status === 0);

// Without the read hook wired, opening the card and the words file by hand also counts.
const tr5 = path.join(t, "manual.jsonl"); fs.writeFileSync(tr5, "");
const S5 = "sess-hhhhhhh";
const w6 = hook("first-touch.mjs", { session_id: S5, transcript_path: tr5, tool_name: "Write", tool_input: { file_path: path.join(t, "essays/intro.md"), content: "x" } });
for (const f of [".claude/harness/modes/writing.md", ".claude/harness/words/essay.md", "docs/AUDIENCE.md"]) fs.appendFileSync(tr5, JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "Read", input: { file_path: path.join(t, f) } }] } }) + "\n");
const w7 = hook("first-touch.mjs", { session_id: S5, transcript_path: tr5, tool_name: "Write", tool_input: { file_path: path.join(t, "essays/intro.md"), content: "x" } });
check("planted: held before, then through once the card and words files were opened", w6.status === 2 && w7.status === 0);

// Told before: naming a workstream the chat has not opened says how its card arrives and what a brief carries.
const tell = words("next, the app counter needs a reset button", "sess-iiiiiii");
check("the prompt tells how the card arrives before any change", /app: read a file in it before the first change/.test(tell.stdout) && /A brief for it carries his words/.test(tell.stdout));

// Briefs.
const brief = (prompt, session = S) => hook("brief.mjs", { session_id: session, tool_name: "Agent", tool_input: { prompt } });
const bb = brief("Write the essay intro in essays/intro.md, make it good.");
check("a brief for the workstream without his words is held", bb.status === 2 && /not in the brief word for word/.test(bb.stderr));
const pasted = (bb.stderr.split("----- begin -----\n")[1] || "").split("\n----- end -----")[0];
check("the hold carries the block to paste, so no command is needed", pasted.includes(msg1) && pasted.includes("docs/AUDIENCE.md"));
{ const J = "sess-jjjjjjj", mj = "for the essay keep every sentence under twenty words";
  words(mj, J);
  const hj = brief("Write the essay intro in essays/intro.md. His words: " + mj, J);
  const pj = (hj.stderr.split("----- begin -----\n")[1] || "").split("\n----- end -----")[0];
  check("the hold carries only what is missing", hj.status === 2 && pj.includes("docs/AUDIENCE.md") && !pj.includes(mj) && !pj.includes(msg1)); }
check("a brief carrying the pasted block from the hold goes through", brief("Write the essay intro in essays/intro.md.\n\n" + pasted).status === 0);
const block = spawnSync("node", [path.join(t, ".claude/harness/bin/words.mjs"), "essay"], { encoding: "utf8", env }).stdout;
check("words.mjs prints a block with his words", block.includes(msg1) && block.includes(msg2));
const bg = brief("Write the essay intro in essays/intro.md.\n\n" + block);
check("a brief carrying the printed block goes through", bg.status === 0);
check("a short workstream name used as an everyday word does not pull that workstream in", !/app:/.test(brief("Write the essay intro in essays/intro.md about a scheduling app.\n\n" + block).stderr));
check("a word containing a folder name (approach, happy) does not pull that workstream in", !/app:/.test(brief("Write the essay intro in essays/intro.md about a happy approach to apps.\n\n" + block).stderr));
check("Owns: none does not excuse a brief that hands out a workstream's files", brief("Owns: none (quick job)\nWrite essays/intro.md").status === 2);
const follow = (message) => hook("brief.mjs", { session_id: S, tool_name: "SendMessage", tool_input: { to: "worker", message } });
check("a follow up to an agent that already has his words goes through", follow("Tighten the second sentence of essays/intro.md").status === 0);
const msg3 = "and drop the word synergy everywhere in the intro";
words(msg3);
const f2 = follow("Apply his latest note to essays/intro.md");
check("a follow up after a new message of his must carry that message", f2.status === 2 && f2.stderr.includes("1 of his messages"));
check("and goes through once it does", follow("Apply this to essays/intro.md: " + msg3).status === 0);
check("a brief that owns nothing, with a reason, goes through", brief("Owns: none (look up the node version)\nWhat node version is installed?").status === 0);
check("a brief about nothing in a workstream, from a chat not in one, goes through", brief("What is 2 + 2?", "sess-ccccccc").status === 0);

// Seeding from words the project already keeps verbatim.
fs.writeFileSync(path.join(t, "docs/his-messages.md"), "# His messages\n\nCopied by script, word for word.\n\nHis first note before any heading.\n\n## 2026-12-03 01:12 UTC\n\nThe essay opens on the reader, not on me.\n\n## 2026-12-03 01:17 UTC\n\nKeep the tense plain.\n");
const seed = () => spawnSync("node", [path.join(t, ".claude/harness/bin/seed.mjs"), "essay", "docs/his-messages.md"], { encoding: "utf8", env });
const sd1 = seed(), sd2 = seed();
check("seeding files each section as one entry, and his words before the first heading", /SEEDED 3/.test(sd1.stdout) && essayWords().includes("His first note before any heading.") && !essayWords().includes("Copied by script") && essayWords().includes("The essay opens on the reader, not on me.") && essayWords().includes("## 2026-12-03T01:12 session seed:his-messages"));
check("seeding twice adds nothing", /SEEDED 0/.test(sd2.stdout));

// It cannot trap a chat.
const S3 = "sess-ddddddd";
const tr3 = path.join(t, "empty.jsonl"); fs.writeFileSync(tr3, "");
let last;
for (let k = 0; k < 4; k++) last = hook("first-touch.mjs", { session_id: S3, transcript_path: tr3, tool_name: "Write", tool_input: { file_path: path.join(t, "essays/other.md"), content: "x" } });
check("after three holds the change goes through", last.status === 0 && /let the change/.test(last.stderr));

// Bad config never breaks a chat.
fs.writeFileSync(path.join(t, ".claude/harness/workstreams.json"), "{ not json");
check("broken config lets everything through", write("essays/intro.md", "sess-eeeeeee").status === 0 && words("hello essay", "sess-eeeeeee").status === 0);

fs.rmSync(t, { recursive: true, force: true });
if (fails) { console.log(`${fails} failed`); process.exit(1); }
console.log("KIT CASES OK");
