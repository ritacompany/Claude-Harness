# Claude harness

My personal layer for Claude: the rules, skills and guards that hold in every project, on both of
my Claude accounts. Each project keeps its own layer on top (Mondai keeps its stages, critic, Figma
checks, replay set and product facts in its own repo).

## What is in it

| Piece | What it does |
| --- | --- |
| `CLAUDE.md` | My working preferences and the one home for every personal rule: deciding, holding a position, how to talk to me, copy rules, truth, agents in one batch, usage as a share of the week, handoffs through the ledger, session titles, kept logs |
| `preferences/claude-ai.md` | The claude.ai account preferences, built from `CLAUDE.md` by `scripts/build-preferences.mjs` (paste it into each account; `preferences/MIGRATION.md` shows where each old line went) |
| `skills/unlazy` | Writes gates before substantial work and checks them before anything is called done (MIT, by Leonxlnx; this copy carries the fix from 4 Nov that lets a turn wait on running agents) |
| `skills/humanizer` | Strips the signs of AI writing from copy (MIT) |
| `skills/resource-sourcing` | Searches for an existing skill, plugin or tool before anything is built |
| `skills/tool-defaults` | My standing defaults for every tool, board, canvas, editor, prototype, dashboard, deck or page built for me, written from 2,956 of my own quotes, with one short file per tool type, `starter/` (the look and behaviour every tool is built from: the Swipe library look in Aspekta, collapsing sides, autosave, send back) and `scripts/tool-check.mjs`, which loads a page at five widths and fails on sideways scroll, a sidebar that cannot collapse, inner scroll boxes, tiny text, a light page, unsaved controls, dashes and missing titles |
| `skills/miss-nothing` | Copies his messages word for word, cuts dictation into short numbered pieces and fails until each one is held by an ask, then a fresh agent (`agents/asks-judge.md`) reads for anything missed. Runs on every message at the size it needs: a quiet check, a quick list or the full check with the fresh reader (`hooks/miss-nothing.mjs` on a computer, the rule in `CLAUDE.md` in the cloud) |
| `skills/taste` | The taste skill. The library itself (researched design rules, techniques, terms and textures with my verdicts) lives in the private ritacompany/swipe, with the Instagram capture route and the layouts workstream |
| `skills/tidy` | Reports duplicate, drifted and dead rules and overlapping skills without changing anything, then applies only the fixes I approve |
| `retired.md`, `tidy-keep.txt` | Where removed rules wait two weeks before deletion, and the restatements kept on purpose |
| `scripts/skill-zip.sh` | Zips skills as whole folders (tests left out) for upload to claude.ai: one by name, or all with no name |
| `hooks/usage-guard.sh` | At 75% of the weekly limit it tells Claude to wrap up; at 85% it refuses to start agents or workflows |
| `hooks/turn-check.mjs` | At the end of each turn, blocks a reply with a dash, an Oxford comma or no footer, and one that started a scheduled task, reminder or PR watch nobody asked for in that chat |
| `flora-gate/` | Refuses every FLORA call until I ask for FLORA in that chat, then waits for my click. A plugin, so it also reaches cloud sessions; `install.sh` sets the same hook on a computer |
| `hooks/unlazy-stop.sh` | Runs unlazy's own check, which refuses a done claim while gates are unmet |
| `plugin/hooks/kit-relay.mjs` | On a computer, runs a project's kit hooks for a chat opened outside that project (home folder, parent folder, another repo), so his words and the card still arrive. Stands aside when the chat was opened in the project itself |
| `hooks/auto-update.sh` | At session start, at most once an hour, pulls the latest harness in the background and reinstalls when it changed |
| `statusline/usage-statusline.sh` | Shows weekly and five hour usage, and saves the weekly figure for the guard |
| `templates/lever-scorecard.md` | The ten lever review, for any project's agent setup |
| `kit/` | The project kit: goes into each project repo so it runs in every chat, cloud included. Files his words verbatim per workstream, hands the model the card for that kind of work (writing, story, build, design, research), its sources and his words before the first change, and holds a brief to another agent that lacks his words. See `kit/README.md` |
| `install.sh` | Puts all of the above in place on a computer |
| `cloud/print-setup-script.sh` | Prints the setup script that fetches `CLAUDE.md` into cloud sessions; the copy can be about two days old |
| `tests/` | Tests for the install, the guard, the turn check, the self update, the cloud setup and the tidy inventory |

## Where each piece reaches

Claude reads these from different places depending on where a session runs, so there are three
ways in (from Anthropic's docs, checked 11 Nov 2026):

| | On a computer | Cloud session | Cowork |
| --- | --- | --- | --- |
| `CLAUDE.md` | install script | setup script | no |
| Account preferences | claude.ai account | claude.ai account (seen 18 Nov 2026) | claude.ai account |
| Skills | install script, or the claude.ai account | claude.ai account only | claude.ai account only |
| Hooks (turn check, unlazy, usage guard) | install script | no: user hooks do not run in the cloud | no |
| Project kit (`kit/`) | in the project repo; `kit-relay.mjs` covers chats opened in another folder | yes: repo hooks run in the cloud | through the account plugin in `plugin/`, untried |

So the skills also need to be turned on in each claude.ai account; that is the only route into
cloud sessions and Cowork. Upload each skill as the zip that `scripts/skill-zip.sh` makes (it leaves
out the test files, which stay in this repo). The account preferences reach every surface, which is
why they are built from `CLAUDE.md` instead of written by hand: in Claude Code both load, so they
must never say different things. A guard that must hold in cloud sessions has to live in that project's
own repo.

## What is enforced and what is only written

Enforced by a tested hook, on a computer: no dashes, no Oxford commas, the footer, nothing scheduled
or watched unasked, unlazy's gates and the usage guard. The tests plant each mistake and check the
hook catches it, and plant clean replies (including two real false alarms) and check it stays quiet.

Written only: deciding, holding a position, plain words, checking before sending, handoffs and
agents in one batch. These need judgment, so no script can hold them.

The FLORA gate (`flora-gate/`) is enforced on a computer by the install script, and in cloud sessions
by the plugin once it is on that claude.ai account. It does not cover plain claude.ai chat, which runs
no hooks: there, set FLORA's tools to need approval, or disconnect it, in the connector settings.
`node tests/flora-gate-cases.mjs` plants each case and prints `FLORA GATE OK`.

In cloud sessions none of the other personal hooks run. A project that needs these checks there keeps
them in its own repo; Mondai does. When a project runs its own turn check or unlazy hook, the
harness versions stand aside so nothing runs twice.

The turn check blocks at most three times in a row, then lets the turn end and says why, so it can
never trap a session. Every run is logged to `~/.claude/state/turn-check.jsonl`.

## Install on a computer

Do this once on each computer, signed in to the account you use there. It needs git and node.

```bash
git clone https://github.com/ritacompany/claude-harness ~/Code/claude-harness
cd ~/Code/claude-harness
./install.sh
```

Then start a new Claude session. Updates come in by themselves: at the start of a session, at most
once an hour, the harness pulls its latest version in the background and reinstalls if anything
changed. It never overwrites edits made in the folder; those skip the update and say so in
`~/.claude/state/auto-update.log`. Keep the folder where it is, since the links point to it.

What it changes in `~/.claude`:
- links `CLAUDE.md`; if you already had one, it is moved to `CLAUDE.md.before-harness` first
- links each skill, except one whose name you already have (it says which it skipped)
- adds the usage guard and status line to `settings.json` and keeps a dated backup; a status line
  you already have keeps showing first, with the weekly figure added after it (its command is
  saved in `~/.claude/state/statusline-wrapped.json`)

The weekly figure only exists on Pro, Max and Ultra plans. With no figure the guard stays quiet.
The levels can be changed with `HARNESS_WEEKLY_WARN` and `HARNESS_WEEKLY_STOP`.

## Set up each claude.ai account

On each of the two accounts:

1. Skills: run `bash scripts/skill-zip.sh` and upload each zip from `dist/` in the skills
   settings on claude.ai (or Customize in the desktop app sidebar), replacing any older copy. Upload
   the whole folder: the account keeps only what is uploaded, so a skill uploaded as SKILL.md alone
   runs without its scripts, templates and references. Skills there reach cloud sessions, Cowork and
   any computer signed in to that account.
2. Preferences: run `node scripts/build-preferences.mjs --stdout` and paste the text over the
   account preferences. Do it again whenever a section marked `surfaces: all` in `CLAUDE.md`
   changes; `node scripts/build-preferences.mjs --check` says when.

3. FLORA gate: save the `flora-gate/` folder as a plugin on the account and turn it on. It takes
   effect in sessions started after that.

## Set up cloud environments

Run `./cloud/print-setup-script.sh` and paste what it prints into the environment's setup script,
at claude.ai/code under the environment's settings, once per environment. It fetches
`CLAUDE.md` from this public repo's main branch (the raw file first, a shallow clone second), and there
is nothing to repaste. Claude Code saves the built environment and reuses it for about two days, so a
merged change reaches new cloud chats when that saved copy expires, or at once after any edit to the
setup script (seen 1 Jan 2027: a new chat ran on rules two merges old). `CLAUDE.md` therefore tells a
chat that needs a harness skill to clone this repo, which also brings the newest rules.
If both routes fail, the session starts without the personal layer and its setup log says so.

## Keeping the rules clean

Every personal rule has one home, `CLAUDE.md`. Each section carries an HTML comment with its id, the
surfaces it is for and the phrases that would show it restated somewhere else; comments cost no
context. The tidy skill runs when asked, after a rule is added and at each park. Its inventory is
read only:

```bash
node skills/tidy/scripts/tidy-inventory.mjs --project ../mondai --prefs pasted-preferences.md
```

It reports drift between copies, skills pointing at missing files, dead references, skills loaded
twice or doing the same job, rules restated outside their home and retired rules past their window.
Nothing changes until I approve; removed rules wait in `retired.md` for two weeks, and restatements
kept on purpose go in `tidy-keep.txt`. The research behind it is in `research/hygiene/REPORT.md`.

## Test it

```bash
bash tests/run.sh
```

It installs into a throwaway folder twice and checks the links, the backups, the stop hooks and the
guard at planted levels (90%, 80%, 40%, an old figure and none). It prints `HARNESS TESTS OK` when
every case passes. `node tests/turn-check-cases.mjs` runs the planted replies for the turn check and
prints `TURN CASES OK`. `bash tests/auto-update-test.sh` checks the self update against a throwaway
remote and prints `AUTO UPDATE OK`. `bash tests/cloud-setup-test.sh` runs the printed cloud setup
script with a working and a failing fetch and prints `CLOUD SETUP OK`. `node tests/tidy-cases.mjs`
plants each kind of mess for the tidy inventory and prints `TIDY CASES OK`.
`node tests/miss-nothing-cases.mjs` plants lost words, vague rows and thin briefs and prints `MISS NOTHING OK`.
`node scripts/build-preferences.mjs --check` fails when the preferences need rebuilding.

## Why we built it rather than adopting a base

On 11 Nov 2026 I read six community setups and Anthropic's docs. The large ones (ECC,
Superpowers) are coding systems shipped as plugins, and plugins installed in Claude Code on a
computer do not reach cloud sessions (plugins enabled on the claude.ai account do; seen 18 Nov 2026). The
install pattern here borrows from PaulRBerg/dot-claude. The full comparison is
`process/harness-engineering/BASE-RESEARCH.md` in the Mondai repo.
