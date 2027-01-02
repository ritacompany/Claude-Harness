#!/usr/bin/env node
// UserPromptSubmit hook: when he sends a tool, skill, pack, repo or post to judge, puts the
// "Judging what I send" section of CLAUDE.md beside his message. The wording lives only there; this
// decides when it is shown. Prints nothing on other messages and never blocks one.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const thing = /\b(skills?|repos?|repositor(y|ies)|tools?|packs?|plug-?ins?|marketplace|mcp|librar(y|ies)|frameworks?|resources?|screenshots?|posts?|frames|slides|terms|system)\b|https?:\/\/|\.zip\b/i;
const judge = [
  /\b(would|could|can|will|does|do|if) (this|these|it|they|that|those)\b.{0,30}\b(work|help|improve|fit|be useful|add|combine|live|belong)\b/i,
  /\bhow (useful|good)\b|\b(anything|more|something|be|is|are) (that (is|would be|could be) )?useful\b|\bworth (it|adding|using|having|installing|keeping|a look)\b/i,
  /\bfit (this|these|it|them) (in|into)\b|\b(utili[sz]e|use) (it|this|these|them) for\b|\bwhere (does|do|would|could) (this|these|it|they) (live|fit|go|belong)\b/i,
  /\b(evaluate|assess|compare|review|analy[sz]e|analysis of)\b.{0,60}\b(skills?|repos?|tools?|packs?|plug-?ins?|setup|these|this|them)\b/i,
  /\bshould (we|i)\b.{0,25}\b(learn|add|install|adopt|use|get|try|keep|put)\b/i,
  /\b(is|are) (this|it|that|these|they|there) (any good|an option)\b|\bany other options\b|\bthinking about (trying|getting|using)\b/i,
  /\broom to grow\b|\b(put|add|save|keep) (this|these|it|them)\b.{0,30}\b(memory|knowledge base|setup|workflow|process|system)\b/i,
  /\b(how|what) about (this|these|it)\b/i,
  /\b(any |your )?(thoughts|opinions?)( on (this|these|it|them))?\s*\?|\bwhat do you think\b|\bcheck (this|these) out\b|\bcheck out (this|these)\b/i,
  /\b(do|does|if) (we|i) (already )?(have|need) (this|these|it)\b/i,
];

export function matches(prompt) {
  const raw = String(prompt || "").trim();
  if (!raw || /^<(task-notification|side-sessions-event|ci-monitor-event|local-command|command-)/.test(raw)) return false;
  // His messages are often dictated, so filler words come out before matching.
  const p = raw.replace(/<\/?pasted_content[^>]*>/g, " ").replace(/\b(like|you know|um+|uh+|kind of|sort of)\b,?/gi, " ").replace(/\s+/g, " ").trim();
  return thing.test(p) && judge.some((r) => r.test(p));
}

export function rule(file, heading = "Judging what I send") {
  try {
    const m = fs.readFileSync(file, "utf8").match(new RegExp(`^## ${heading}\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m"));
    return m ? m[1].replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ").trim() : "";
  } catch { return ""; }
}

const self = fileURLToPath(import.meta.url);
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(self)) {
  let prompt = "";
  try { prompt = JSON.parse(fs.readFileSync(0, "utf8")).prompt ?? ""; } catch { process.exit(0); }
  const text = matches(prompt) && rule(path.join(path.dirname(fs.realpathSync(self)), "..", "CLAUDE.md"));
  if (text) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "UserPromptSubmit",
    additionalContext: `The user's own rule for judging something they send. If this message does not do that, ignore it. ${text}` } }));
}
