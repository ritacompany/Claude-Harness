// G3: the starter works in Chromium at 1440 and 390. Runs on the inlined page, as it would be published.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
for (const where of [undefined, process.cwd(), "/opt/node22/lib/node_modules", "/usr/local/lib/node_modules", "/usr/lib/node_modules"]) {
  try { chromium = (where ? require(require.resolve("playwright", { paths: [where] })) : require("playwright")).chromium; break; } catch {}
}
if (!chromium) { console.log("playwright missing"); process.exit(3); }

const dir = mkdtempSync(join(tmpdir(), "starter-e2e-"));
const out = join(dir, "starter.html");
execFileSync("node", ["skills/tool-defaults/starter/inline.mjs", "skills/tool-defaults/starter/starter.html", out]);
const url = pathToFileURL(resolve(out)).href;

const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--headless", "--no-sandbox"] }); }
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
await ctx.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e.message || e)));
await page.goto(url);
await page.waitForTimeout(300);

const w = (sel) => page.evaluate((s) => { const el = document.querySelector(s); if (!el) return -1; const st = getComputedStyle(el); return st.display === "none" ? 0 : el.getBoundingClientRect().width; }, sel);

// left sidebar collapses to its rail and comes back
ok((await w("[data-part=side]")) > 200, "sidebar not open at start");
await page.click("[data-collapse=side]");
ok((await w("[data-part=side]")) === 0 && (await w("[data-rail=side]")) > 0, "sidebar did not collapse to its rail");
await page.click("[data-open=side]");
ok((await w("[data-part=side]")) > 200, "sidebar did not come back");

// right panel drags wider, collapses and comes back
const p0 = await w("[data-part=panel]");
const g = await page.locator("[data-grip]").boundingBox();
await page.mouse.move(g.x + 3, g.y + 200); await page.mouse.down(); await page.mouse.move(g.x - 120, g.y + 200, { steps: 6 }); await page.mouse.up();
const p1 = await w("[data-part=panel]");
ok(p1 > p0 + 80, `panel did not drag wider (${p0} to ${p1})`);
await page.click("[data-collapse=panel]");
ok((await w("[data-part=panel]")) === 0 && (await w("[data-rail=panel]")) > 0, "panel did not collapse to its rail");
await page.click("[data-open=panel]");
ok(Math.abs((await w("[data-part=panel]")) - p1) < 3, "panel did not come back at its dragged width");

// tabs switch
await page.click("#tabNotes");
ok(await page.isVisible("#paneNotes") && !(await page.isVisible("#paneDesign")), "Notes tab did not open");
await page.click("#tabDesign");
ok(await page.isVisible("#paneDesign"), "Design tab did not come back");

// a control change shows and survives a reload; scrubbing a label changes the value
await page.fill("[data-f=size]", "40");
ok((await page.$eval(".sample", (e) => getComputedStyle(e).getPropertyValue("--q").trim())) === "40px", "type size did not reach the preview");
const lab = await page.locator(".nf:has([data-f=radius]) .nl").boundingBox();
await page.mouse.move(lab.x + 10, lab.y + 8); await page.mouse.down(); await page.mouse.move(lab.x + 30, lab.y + 8, { steps: 4 }); await page.mouse.up();
ok((await page.inputValue("[data-f=radius]")) === "26", `scrub did not step the radius (got ${await page.inputValue("[data-f=radius]")})`);
await page.reload(); await page.waitForTimeout(300);
ok((await page.inputValue("[data-f=size]")) === "40", "type size lost on reload");
ok((await w("[data-part=panel]")) > p0 + 80, "panel width lost on reload");
ok((await page.textContent("#items")).includes("edited"), "edited item not marked in the sidebar");

// send back shows the values and copies them
await page.click("#sendBtn");
ok(await page.isVisible("#sendDialog"), "send back dialog did not open");
ok((await page.textContent("#sendDialog pre")).includes("type 40px"), "send back text lacks the edited value");
await page.click("#sendDialog [data-copy]");
await page.waitForTimeout(150);
ok(/Copied|Selected/.test(await page.textContent("#sendDialog [data-copy]")), "copy button gave no answer");
await page.click("#sendDialog [data-close]");

// every button has a hover state that changes colour or fill, and nothing moves on hover
const btns = await page.$$("button:visible");
for (const b of btns) {
  const box0 = await b.boundingBox();
  const s0 = await b.evaluate((e) => { const s = getComputedStyle(e); return s.color + s.backgroundColor + s.borderColor; });
  await b.hover();
  await page.waitForTimeout(220);
  const s1 = await b.evaluate((e) => { const s = getComputedStyle(e); return s.color + s.backgroundColor + s.borderColor; });
  const box1 = await b.boundingBox();
  const name = (await b.getAttribute("aria-label")) || (await b.innerText()).trim();
  const current = await b.evaluate((e) => e.getAttribute("aria-current") === "true" || e.getAttribute("aria-selected") === "true" || e.getAttribute("aria-pressed") === "true");
  if (!current) ok(s0 !== s1, `no hover state on "${name}"`);
  ok(Math.abs(box0.x - box1.x) < 0.5 && Math.abs(box0.width - box1.width) < 0.5, `"${name}" moves on hover`);
}

// phone: one column, no sideways scroll, controls reachable
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(250);
ok(!(await page.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1)), "sideways scroll at 390");
ok(await page.isVisible("[data-f=size]"), "controls not reachable on the phone");
ok((await page.$eval(".sample", (e) => e.getBoundingClientRect().right)) <= 390, "preview card spills at 390");

ok(errors.length === 0, "script errors: " + errors.join(" | "));
await browser.close();
if (fails.length) { console.log(fails.join("\n")); console.log(`starter e2e failed: ${fails.length}`); process.exit(1); }
console.log("starter e2e passed");
