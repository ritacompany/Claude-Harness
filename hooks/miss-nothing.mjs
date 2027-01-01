#!/usr/bin/env node
// UserPromptSubmit hook: when he asks in any wording that nothing be missed, or sends a long message,
// puts the "Missing nothing" section of CLAUDE.md beside it, so there is no phrase to remember. The
// wording lives only there. Prints nothing on other messages and never blocks one.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rule } from "./assess-sent.mjs";

const LONG = 300; // words, the length at which Mondai's turn check also asks for a list
const ways = [
  /\bmiss(es|ed|ing)? (nothing|none)\b|\bnothing\b.{0,30}\b(is|gets?|got|was|be|goes|went|being) (missed|missing|lost|left out|forgotten|dropped)\b/i,
  /\b(don'?t|do not|didn'?t|did not|never|without|not|did you|have you|if you|you) (miss|missing|missed|forget|forgetting|forgot|skip|skipped|leave out|left out) (anything|any of|a thing|something|everything)\b/i,
  /\b(go|went|going|look|read) (back )?(through|over) (all )?(of )?(my|the|these|those) (\w+ )?(messages?|asks|requests)\b/i,
  /\b(list|checklist|inventory)\b.{0,30}\b(everything|all|every thing|each thing)\b.{0,20}\bi('ve| have)? (said|asked|sent|mentioned|told|wanted)\b/i,
  /\b(did|do|have|make sure|sure) you (get|got|have|catch|caught|cover|covered) (everything|all of (it|that|this))\b/i,
  /\byou know what to do\b/i,
  /\b(use|do|run|make|follow|apply|with|know|and) (our|my) checklist\b|\b(use|do|run) the checklist[.!]?$|^(our |the )?checklist[.!]?$/i,
  // "Our process" alone is too wide: he has many. It counts only when he also names the list or the checks.
  /\bour (\w+ )?process\b.{0,80}\b(a list|the list|checklist|the checks|missed)\b|\bwhole thing with the (checks|list|checklist)\b/i,
];
export function wants(prompt) {
  const raw = String(prompt || "").trim();
  if (!raw || /^<(task-notification|side-sessions-event|ci-monitor-event|local-command|command-)/.test(raw)) return false;
  const p = raw.replace(/<pasted_content\b[^>]*>[\s\S]*?<\/pasted_content[^>]*>/g, " ").replace(/’/g, "'") // what he pasted is not him asking
    .replace(/\b(like|you know(?! (what|our|my)\b)|um+|uh+|kind of|sort of)\b,?/gi, " ").replace(/\s+/g, " ").trim();
  return p.split(" ").length >= LONG || ways.some((r) => r.test(p));
}
const self = fileURLToPath(import.meta.url);
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(self)) {
  let prompt = "";
  try { prompt = JSON.parse(fs.readFileSync(0, "utf8")).prompt ?? ""; } catch { process.exit(0); }
  const text = wants(prompt) && rule(path.join(path.dirname(fs.realpathSync(self)), "..", "CLAUDE.md"), "Missing nothing");
  if (text) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "UserPromptSubmit",
    additionalContext: `The user's own rule for long messages and for asking that nothing be missed. If this message is a single question or one small fix, ignore it. ${text}` } }));
}
