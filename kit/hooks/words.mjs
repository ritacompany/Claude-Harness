// UserPromptSubmit. Files his message verbatim under the workstream it is about, so his words are
// never retyped or summarised and outlive the chat. When the chat is already working in a
// workstream, it puts that workstream's card back in front of the model with the new words.
//
// Filing: a message naming a workstream (its name, a match keyword or a folder) goes to that one;
// otherwise to the workstream this chat is working in; otherwise to _unfiled, which is handed over
// with the first workstream the chat touches.
import { readInput, projectDir, loadConfig, cleanPrompt, workstreamsInText, appendEntry, wordsFile, loadState, saveState, log, modeCard } from "../lib/core.mjs";

const input = readInput();
const proj = projectDir(input);
const cfg = loadConfig(proj);
const session = String(input.session_id || "unknown").slice(0, 12);
const text = cleanPrompt(input.prompt);
if (!text || !cfg.workstreams.length) process.exit(0);

const st = loadState(proj, session);
let targets = workstreamsInText(cfg, text);
if (!targets.length && st.active) targets = cfg.workstreams.filter(w => w.name === st.active);
const names = targets.length ? targets.map(w => w.name) : ["_unfiled"];
for (const n of names) appendEntry(wordsFile(proj, n), session, text);
log(proj, { hook: "words", session, filed: names });

if (st.active && names.includes(st.active)) {
  const w = cfg.workstreams.find(x => x.name === st.active);
  // The card stays in view while the work happens, not only at the first write.
  process.stdout.write(`Working in ${w.name} (${w.mode}). His new message is filed in .claude/harness/words/${w.name}.md. Make the next step with it and this card in mind:\n\n${modeCard(proj, w.mode)}\n`);
}
saveState(proj, session, st);
