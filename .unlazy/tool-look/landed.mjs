// G5: the tool look change is on origin/main.
import { execFileSync } from "node:child_process";
const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
git("fetch", "-q", "origin", "main");
const has = (p) => { try { git("cat-file", "-e", `origin/main:${p}`); return true; } catch { return false; } };
const skill = git("show", "origin/main:skills/tool-defaults/SKILL.md");
if (has("skills/tool-defaults/starter/tool.css") && has("skills/tool-defaults/starter/fonts/aspekta-500.woff") && /Start from the starter kit/.test(skill) && !/square corners/.test(skill)) console.log("tool look on origin/main");
else { console.log("not on origin/main yet"); process.exit(1); }
