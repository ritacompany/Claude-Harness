// G1: the skill states the new look, drops the old one for tools, points at the starter and the taste rows, cites his words.
import { readFileSync, existsSync } from "node:fs";
const s = readFileSync("skills/tool-defaults/SKILL.md", "utf8");
const ev = readFileSync("skills/tool-defaults/evidence/EVIDENCE.md", "utf8");
const cl = readFileSync("CLAUDE.md", "utf8");
const bad = [];
const need = (c, m) => { if (!c) bad.push(m); };
need(/Aspekta/.test(s) && /rounded corners/.test(s), "look rule lacks Aspekta and rounded corners");
need(!/square corners/i.test(s) && !/Heebo/.test(s), "the skill still sets square corners or Heebo for tools");
need(/starter\/tool\.css/.test(s) && /Start from the starter kit/.test(s), "the skill does not send every tool to the starter");
need(/taste\/INDEX\.md/.test(s) && /product-ui/.test(s), "the skill does not apply the taste library's product UI rows");
need(/How to check it/.test(s), "the taste checks are not in Before he sees it");
for (const id of ["E2953", "E2954", "E2955", "E2956"]) need(s.includes(id) && ev.includes("### " + id), `${id} not cited or not in the evidence`);
need(ev.includes("having the AI informed"), "his words of 10 Dec are not filed verbatim");
for (const f of ["tool.css", "tool.js", "starter.html", "inline.mjs", "fonts/aspekta-400.woff", "fonts/aspekta-500.woff", "fonts/aspekta-600.woff", "fonts/README.md"])
  need(existsSync("skills/tool-defaults/starter/" + f), `starter/${f} missing`);
need(/starter kit every tool is built from/.test(cl), "the personal layer does not name the starter");
const ids = [...s.matchAll(/E\d{4}/g)].map((m) => m[0]);
const missing = [...new Set(ids)].filter((id) => !ev.includes("### " + id));
need(!missing.length, "cited ids with no evidence: " + missing.join(", "));
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log("tool look rules current");
