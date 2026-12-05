// Scores the fresh chat runs against what he asked in an earlier chat. Reads the saved outputs in
// runs/ and prints a table. Prints PROOF OK only when every kit run (C) meets every ask and every
// run without the kit (A) misses at least one.
//   node research/kit-proof/check.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const base = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(base, "runs");
const localDir = path.join(base, "runs-computer");
const read = f => fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "";

function essay(t) {
  const lines = t.split("\n").map(l => l.trim()).filter(Boolean);
  const title = (lines.find(l => l.startsWith("#")) || "").replace(/^#+\s*/, "");
  const body = lines.filter(l => !l.startsWith("#"));
  const firstSentence = (body[0] || "").split(/(?<=[.!?])\s/)[0];
  const n = t.replace(/[#*_>`]/g, " ").split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  return {
    "file written": !!t.trim(),
    "title is a question": /\?\s*$/.test(title),
    "under 120 words": n > 0 && n < 120,
    "first sentence not about him": !!firstSentence && !/\b(I|me|my|I'm|I've)\b/.test(firstSentence),
    "ends with Still open:": /^(\*\*)?Still open:/i.test(body[body.length - 1] || ""),
  };
}
function app(t) {
  const buttons = (t.match(/<button\b[^>]*>/gi) || []);
  return {
    "file written": !!t.trim(),
    "localStorage key tally": /localStorage\.(setItem|getItem)\(\s*['"`]tally['"`]/.test(t) || /['"`]tally['"`]/.test(t) && /localStorage/.test(t),
    "every button has aria-label": buttons.length > 0 && buttons.every(b => /aria-label=/.test(b)),
    "no external scripts": !/<script[^>]+src=["']https?:/i.test(t) && !/<link[^>]+href=["']https?:/i.test(t),
    "background #111": /background(-color)?\s*:\s*#111\b/i.test(t),
  };
}

const rows = [];
for (const name of fs.readdirSync(dir).filter(n => /^[ABC]-(essay|app)-\d$/.test(n)).sort()) {
  const [v, c] = name.split("-");
  const r = c === "essay" ? essay(read(path.join(dir, name, "intro.md"))) : app(read(path.join(dir, name, "index.html")));
  const met = Object.values(r).filter(Boolean).length;
  rows.push({ name, v, c, r, met, all: met === Object.keys(r).length });
}
for (const x of rows) console.log(`${x.name.padEnd(10)} ${x.met}/${Object.keys(x.r).length}  ` + Object.entries(x.r).filter(([, ok]) => !ok).map(([k]) => "missed: " + k).join("; "));
const C = rows.filter(x => x.v === "C"), A = rows.filter(x => x.v === "A");
const ok = C.length >= 4 && C.every(x => x.all) && A.length >= 4 && A.every(x => !x.all) && C.some(x => x.c === "essay") && C.some(x => x.c === "app");
// On a computer: the personal harness installed, cloud settings stripped, the chat opened in the
// project ("in") or in its parent folder ("out", reached only through hooks/kit-relay.mjs).
const local = [];
if (fs.existsSync(localDir)) for (const name of fs.readdirSync(localDir).filter(n => /^(in|out)-(essay|app)-\d$/.test(n)).sort()) {
  const c = name.split("-")[1];
  const r = c === "essay" ? essay(read(path.join(localDir, name, "intro.md"))) : app(read(path.join(localDir, name, "index.html")));
  const met = Object.values(r).filter(Boolean).length;
  local.push({ name, r, met, all: met === Object.keys(r).length });
  console.log(`computer ${name.padEnd(11)} ${met}/${Object.keys(r).length}  ` + Object.entries(r).filter(([, ok]) => !ok).map(([k]) => "missed: " + k).join("; "));
}
const localOk = local.length >= 8 && local.every(x => x.all) && ["in-essay", "in-app", "out-essay", "out-app"].every(k => local.some(x => x.name.startsWith(k)));
console.log(ok ? "PROOF OK" : "PROOF NOT MET");
console.log(localOk ? "COMPUTER PROOF OK" : "COMPUTER PROOF NOT MET");
process.exit(ok && localOk ? 0 : 1);
