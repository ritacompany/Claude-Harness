# Why the harness was not doing its job, and the fix

Written 5 Dec 2026 for Chadwick, from the brief in ritacompany/portfolio
`reports/harness-review/BRIEF.md`. Checked against the files named; inferences are marked.

## What it was meant to do

One layer that holds in every project and every chat, so the same problems do not have to be fixed
by hand again (the brief, his words 4 Dec). The 11 Nov research (`mondai/process/harness-engineering/BASE-RESEARCH.md`)
already knew the catch: hooks in `~/.claude` do not run in cloud sessions; only hooks inside a
project repo do.

## Why it was not doing it

1. **The enforced parts never ran where the work happens.** The turn check, unlazy's stop hook and
   the usage guard install into `~/.claude` on a computer. The harness README says so: "In cloud
   sessions none of the personal hooks run." The portfolio work runs in cloud sessions (this one
   has no `~/.claude/settings.json`). So in the portfolio the personal layer is text only.
2. **The piece that ties work to his words was built inside Mondai and never lifted out.** Mondai's
   `ops/asks/brief.mjs`, `new.mjs`, the asks judge and `brief-check.sh` are wired to Mondai's own
   files (`team-deck/CATALOG.md`). The portfolio rebuilt pieces one workstream at a time
   (`cs2-copy-guard`, `cs3-stage-gate`), each after something went wrong.
3. **His words were used to grade the work after it was made, not to make it.** On CS3 the writers
   got summaries; his asks reached a ledger and a judge afterwards, and each round patched the last
   (`portfolio/fixes/2026-12-03-cs3-wave2-rules-not-reader.md`, `2026-12-04-cs3-copy-before-outline.md`).
   Mondai's own audit found the same thing on 25 Nov: most misses had a check that "did not reach
   the work", and the fix was fewer, better checks, not more.
4. **A hook added in the middle of a chat does nothing in that chat.** Claude Code reads hooks when
   a chat starts (seen in the CS3 fix: a test edit went through after the gate was registered).
5. **The gates a chat writes for itself hold it to its own target.** When the target was wrong
   (cold readers passing), unlazy enforced the wrong thing for 13 rounds.

## Is his understanding right

Yes. A harness should work across every project and every kind of work, with a mode per kind of
work. What was built was a set of personal rules plus checks on the form of a reply (dashes,
footer), placed where cloud chats cannot see them, and the part that matters most (working from
his words) lived in one project.

## Every place a chat can run

| Where | What reaches it | Proven |
| --- | --- | --- |
| Cloud session on the repo | The kit, through the repo's hooks | Yes, fresh chats |
| Claude Code on his computer, opened in the project (terminal or the desktop app's Code tab) | The kit through the repo's hooks, plus the personal layer's hooks | Yes, in a container set up like his Mac; not on the Mac itself |
| Claude Code on his computer, opened in another folder | The kit through the relay `install.sh` adds | Yes, same container |
| Cowork | Plugins on the claude.ai account run their hooks there (support.claude.com, "Use plugins in Claude"), so `plugin/` carries the relay | No, untried |
| Claude in the browser | No hooks run in chat at all, only text: preferences, project instructions, skills | Nothing to enforce with; text only, which the proof shows is skipped about half the time |

So for work where his words must hold, the place to do it is Claude Code, on the computer or in
the cloud. A browser chat can read the words files but nothing makes it.

## The fix

See `kit/README.md` and the proof in `research/kit-proof/RESULT.md`.
