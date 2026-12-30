// The hook that puts "Judging what I send" beside a message. Prints ASSESS SENT OK when all pass.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { matches, rule } from "../hooks/assess-sent.mjs";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const yes = [
  "how about this https://example.com/skills/some-skill",
  "WOULD THIS IMPROVE MY OUTPUT? https://example.com",
  "I saw this repo, can you figure out how we could like fit this into our workflow",
  "tell me how useful you think these skills are for the work I do",
  "here's a repo, thoughts?",
  "check out this skill https://example.com",
  "someone posted these tools, I wanted to know if these would work",
];
const no = [
  "fix the padding on section 2",
  "commit this and open a pull request",
  "what do you think of the new headline",
  "make the headline smaller and move the image left",
  "<task-notification>a skill finished, would this work</task-notification>",
  "",
];
let bad = 0;
const check = (name, ok) => { if (!ok) { bad++; console.log("FAIL ", name); } };
yes.forEach((p) => check(`fires: ${p}`, matches(p)));
no.forEach((p) => check(`quiet: ${p}`, !matches(p)));
check("the section is in CLAUDE.md", rule(path.join(root, "CLAUDE.md")).startsWith("When I send"));
check("no section, no text", rule(path.join(root, "README.md")) === "");
const run = (input) => spawnSync(process.execPath, [path.join(root, "hooks/assess-sent.mjs")], { input, encoding: "utf8" });
const hit = run(JSON.stringify({ prompt: yes[0] })), miss = run(JSON.stringify({ prompt: no[0] })), junk = run("not json");
check("prints the rule on a match", hit.status === 0 && JSON.parse(hit.stdout).hookSpecificOutput.additionalContext.includes("never the verdict"));
check("silent otherwise", miss.status === 0 && miss.stdout === "");
check("broken input never blocks a message", junk.status === 0 && junk.stdout === "");
if (bad) process.exit(1);
console.log("ASSESS SENT OK");
