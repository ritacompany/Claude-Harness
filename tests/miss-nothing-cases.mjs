// The miss-nothing skill and its hook. Prints MISS NOTHING OK when all pass. Every message here is made up.
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
import { pieces, toSource, hisMessages, check, parse, rowHash, listHash, brief, briefFaults, MAX } from "../skills/miss-nothing/scripts/asks.mjs";
import { size } from "../hooks/miss-nothing.mjs";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let bad = 0; const ok = (n, v) => { if (!v) { bad++; console.log("FAIL ", n); } };
const W = (t) => t.match(/\S+/g).join(" ");

// Cutting
const dictated = "okay so the kettle page needs a new photo and also the price is wrong on mobile I think it says forty but it should be fifty and then can you check if the footer links work because someone told me one was broken and like don't touch the header at all I mean it I spent ages on that and maybe we could try a darker green for the buttons but only if it still passes contrast and oh yeah tell me whether the newsletter form actually sends anything because I never got one";
const src = toSource(dictated);
ok("a dictated run with no full stops is cut into short pieces", pieces(src).length >= 5 && pieces(src).every((p) => p.split(" ").length <= MAX));
ok("no word lost or moved", W(src) === dictated);
ok("a run with no joining words is still cut", pieces(toSource(Array(90).fill("word").join(" "))).length >= 4);
const listy = "# not a heading, a line of his\n- fix the lamp\n- move the chair\nSee v2.1 now. Done? Yes!";
ok("lines, a leading # and full stops all survive", pieces(toSource(listy)).length === 6 && pieces(toSource(listy))[0].startsWith("#"));
let saved = ""; const pasted = toSource(`look at this <pasted_content id="1">${"old text ".repeat(100)}</pasted_content> and fix it`, (p) => (saved = p, "pasted-1.txt"));
ok("a long paste is set aside, what he said around it stays", saved.length > 500 && /look at this/.test(pasted) && /and fix it/.test(pasted) && pieces(pasted).length === 3);

// Reading the chat
const row = (o) => JSON.stringify({ type: "user", origin: { kind: "human" }, timestamp: "2026-01-02T03:04:05Z", ...o });
const chat = [row({ message: { content: "first" } }), row({ origin: undefined, message: { content: [{ type: "tool_result", content: "x" }] } }),
  row({ isMeta: true, message: { content: "meta" } }), row({ isSidechain: true, message: { content: "agent" } }), row({ origin: { kind: "task" }, message: { content: "notice" } }),
  JSON.stringify({ type: "attachment", attachment: { type: "queued_command", prompt: "sent while working", origin: { kind: "human" } } }),
  row({ message: { content: [{ type: "text", text: "sent while working and more" }] } }), "not json"].join("\n");
ok("only his messages, with one sent mid work counted once", JSON.stringify(hisMessages(chat).map((m) => m.text)) === '["first","sent while working and more"]');

// The list
const S = "Fix the lamp.\n\nI was thinking about lunch.\n\nMove the chair.\n";
const r1 = "| A1 | Fix the lamp | it flickers | S1 | lead | done | out/lamp.md | the flicker is gone, tested twice |", r2 = "| A2 | Move the chair | by the window | S3 | lead | his | | |";
const L = (...rows) => ["Source: `s.md`", "Context: S2 (thinking aloud, no request)", ...rows].join("\n");
const good = L(r1, r2), judged = (t) => ({ A1: { hash: rowHash(parse(t).rows[0]), verdict: "enough", reason: "x" }, LIST: { hash: listHash(parse(t), S), verdict: "enough", reason: "x" } });
const run = (t, o = {}) => check(t, { source: S, exists: (p) => p === "out/lamp.md", verdicts: judged(t), final: true, ...o }).faults;
ok("a clean list passes: " + run(good), run(good).length === 0);
const planted = {
  "a piece of his in no row": run(good.replace("Context: S2 (thinking aloud, no request)", "")),
  "a piece that does not exist": run(good.replace("| S3 |", "| S3, S9 |")),
  "Context with no reason": run(good.replace(" (thinking aloud, no request)", "")),
  "a row from none of his words": run(good.replace("| S3 |", "| |") + "\nContext: S3 (nothing here to do)"),
  "done with no answer": run(good.replace("out/lamp.md", "")), "answered in a missing file": run(good.replace("out/lamp.md", "out/nope.md")),
  "done with no reason": run(good.replace("the flicker is gone, tested twice", "")), "a made up status": run(good.replace("| his |", "| finished |")),
  "the same id twice": run(good.replace("A2", "A1")), "no owner": run(good.replace("S3 | lead", "S3 | ")),
  "still open at the end": run(good.replace("| his |", "| open |")), "still handed on at the end": run(good.replace("| his | |", "| handed | chat two |")),
  "handed to nobody": run(good.replace("| his |", "| handed |"), { final: false }), "his words missing": run(good, { source: null }),
  "never judged": run(good, { verdicts: {} }), "row changed after the judge": run(good.replace("tested twice", "tested three times"), { verdicts: judged(good) }),
  "ask reworded after the fresh read": run(good.replace("by the window", "anywhere"), { verdicts: judged(good) }),
  "judged short": run(good, { verdicts: { ...judged(good), LIST: { ...judged(good).LIST, verdict: "short" } } }),
  "one vague row over a dictated message": check(L(`| A1 | Do the page | all of it | S1-S${pieces(src).length} | lead | open | | |`).replace(/^Context.*\n/m, ""), { source: src }).faults,
  "a long message typed in by hand, uncut": check(L("| A1 | Do the page | all of it | S1 | lead | open | | |").replace(/^Context.*\n/m, ""), { source: dictated }).faults,
};
for (const [n, f] of Object.entries(planted)) ok("caught: " + n, f.length > 0);
ok("work in progress passes before the end", check(good.replace("| his |", "| open |"), { source: S }).faults.length === 0);

// Briefs
const b = brief(good, S, ["A1", "A2"], "ASKS.md");
ok("a printed brief carries his words", /Fix the lamp\./.test(b) && briefFaults(good, S, b).length === 0);
ok("a summary in place of his words is caught", briefFaults(good, S, "Owns: A2 (ASKS.md)\nshift furniture").length === 1);
ok("a brief that names no asks is caught", briefFaults(good, S, "please tidy up").length === 1);

// As a command, from start to a later message
const t = fs.mkdtempSync(path.join(os.tmpdir(), "miss-")), tr = path.join(t, "c.jsonl"), dir = path.join(t, "w"), file = path.join(dir, "ASKS.md");
const A = (...x) => { const r = spawnSync(process.execPath, [path.join(root, "skills/miss-nothing/scripts/asks.mjs"), ...x], { encoding: "utf8", cwd: t }); return { out: r.stdout, code: r.status }; };
fs.writeFileSync(tr, chat);
ok("lists messages", /^2 .*sent while working and more/m.test(A("messages", "--transcript", tr).out));
ok("starts from the picked one", /S1  sent while/.test(A("start", dir, "--transcript", tr, "--pick", "2").out));
ok("an empty list fails", A("check", file).code === 1);
ok("never overwrites a list", A("start", dir, "--transcript", tr).code === 1);
ok("a message already held is not added twice", /nothing new/.test(A("add", file, "--transcript", tr, "--pick", "2").out));
ok("a later message is added after the rest", /S2  first/.test(A("add", file, "--transcript", tr, "--pick", "1").out));
fs.appendFileSync(file, "| A1 | It | that | S1, S2 | lead | open | | |\n");
ok("a whole list passes as a command", /ASKS OK/.test(A("check", file).out) && A("check", file, "--final").code === 1);
fs.rmSync(t, { recursive: true });

// The hook: his own ways of saying it, and none on ordinary messages
for (const p of ["miss nothing", "make sure nothing is missed", "go through my message and make sure nothing gets missed", "please don't miss anything", "make a detailed list of everything I said",
  "you know what to do", "and like you know what to do ok", "did you get everything?", "use our checklist", "fix all that and do the checklist", "checklist", "and like do our checklist", "use our process like you know the whole thing with the checks, making a list", "go through my messages", "make sure you don’t forget anything", dictated.repeat(2)]) ok("starts: " + p.slice(0, 60), size(p) === "list");
for (const p of ["fix the padding on section 2", "the image is missing on mobile", "nothing works on this page", "go through the design and check the spacing", "list all the colours", "write a page about our process", "use our process", "follow our design process", "do the usual checks", "design a checklist screen", "follow our QA checklist", "use the checklist component", "the checkout process is slow", "", "<task-notification>nothing was missed</task-notification>",
  `fix this <pasted_content id="1">${"word ".repeat(400)} miss nothing</pasted_content>`]) ok("no list: " + p.slice(0, 60), size(p) !== "list");
for (const p of ["yes", "k", "merge it", "", "<task-notification>a long notice about some finished work here</task-notification>"]) ok("silent: " + p.slice(0, 40), size(p) === "");
ok("an ordinary message gets the quiet check", size("fix the padding on section 2 please") === "quiet");
const hook = (p) => { const r = spawnSync(process.execPath, [path.join(root, "hooks/miss-nothing.mjs")], { input: p, encoding: "utf8" }); return r.status ? "crashed" : r.stdout && JSON.parse(r.stdout).hookSpecificOutput.additionalContext; };
const quiet = hook('{"prompt":"fix the padding on section 2 please"}'), list = hook('{"prompt":"use our checklist"}');
ok("the quiet check carries the opening only", /account for each thing/.test(quiet) && !/quick list/.test(quiet));
ok("the list brings every size", /account for each thing/.test(list) && /quick list/.test(list) && /fresh reader/.test(list));
ok("broken input never blocks a message", hook("not json") === "");
if (bad) process.exit(1);
console.log("MISS NOTHING OK");
