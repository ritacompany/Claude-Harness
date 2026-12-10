#!/usr/bin/env node
// Turns a tool built on the starter into one self-contained HTML file: tool.css, tool.js and any other
// local stylesheet or script are inlined, and the Aspekta fonts are embedded, so the page works as an
// Artifact or opened straight from disk.
// Usage: node inline.mjs <tool.html> <out.html>
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";

const [, , src, out] = process.argv;
if (!src || !out) { console.log("usage: node inline.mjs <tool.html> <out.html>"); process.exit(2); }
const here = dirname(resolve(src));
const kit = dirname(new URL(import.meta.url).pathname);
const find = (p) => [join(here, p), join(kit, p)].find(existsSync);

const fonts = (css, base) => css.replace(/url\((fonts\/[^)]+\.woff2?)\)/g, (m, p) => {
  const f = [join(base, p), join(kit, p)].find(existsSync);
  if (!f) return m;
  return `url(data:font/${p.endsWith("woff2") ? "woff2" : "woff"};base64,${readFileSync(f).toString("base64")})`;
});

let html = readFileSync(src, "utf8");
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, p) => {
  const f = /^https?:/.test(p) ? null : find(p);
  return f ? `<style>\n${fonts(readFileSync(f, "utf8"), dirname(f))}\n</style>` : m;
});
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, p) => {
  const f = /^https?:/.test(p) ? null : find(p);
  return f ? `<script>\n${readFileSync(f, "utf8")}\n</script>` : m;
});
html = html.replace(/<style>([\s\S]*?)<\/style>/g, (m, css) => `<style>${fonts(css, here)}</style>`);
writeFileSync(out, html);
console.log(`inlined: ${out} (${Math.round(html.length / 1024)} KB)`);
