// G2: the inlined starter, as it is published, passes the tool-defaults checker.
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "starter-check-"));
execFileSync("node", ["skills/tool-defaults/starter/inline.mjs", "skills/tool-defaults/starter/starter.html", join(dir, "starter.html")]);
try { process.stdout.write(execFileSync("node", ["skills/tool-defaults/scripts/tool-check.mjs", join(dir, "starter.html"), "--out", join(dir, "shots")], { encoding: "utf8" })); }
catch (e) { process.stdout.write(e.stdout || ""); process.exit(1); }
