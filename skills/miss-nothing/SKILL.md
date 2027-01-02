---
name: miss-nothing
description: Turns his long or dictated messages into a complete list of asks, checked against his exact words, splits it between chats when needed and has a fresh agent confirm nothing was missed. Use when he says it in any wording, such as miss nothing, make sure nothing is missed, don't miss anything, go through my messages, make a list of everything I said, did you get everything, you know what to do or use our checklist; and without being asked on any message with three or more separate things in it or about 150 words. Not for "our process" said alone, which may mean any of his processes. A message with one or two things needs no list.
---

# Miss nothing

He talks through many things at once, often dictated with no full stops. He should never have to
explain this process, or remember a phrase for it. It runs on every message, at the size it needs:

| Size | When | What to do |
| --- | --- | --- |
| Quiet | One or two things | Account for each one before replying. No list, no mention. Do not use this skill. |
| Quick list | Three or more things, or about 150 words | Steps 1 and 2 with the list in a temporary folder outside the repo, then the work, then `A check` once every row is done. No fresh reader. Answer each ask in the reply; do not show the list apart from it. |
| Full check | A large build, work split across chats however small, or his asking for it | Every step below, with the list kept |

Go up a size when in doubt about what he meant or when a quick list grows past about eight asks. Later
messages on the same work go onto the same list with `A add`, never a new one.

`A` below is `node <this folder>/scripts/asks.mjs`. Run from the project folder.

## 1. Copy his words

`A messages` lists what he sent in this chat, including messages sent while you were working. Take
every message that bears on the work: `A start <folder> --pick 1,3-5`, or no `--pick` for all. If in
doubt, take it. It copies them exactly and prints short numbered pieces, S1 onwards. Where the chat has
no record to read (Cowork, claude.ai), save his messages exactly as sent and pass `--file`.

The folder is the work's own folder, or `asks/<topic>/` in the project. Commit it with the work in a
private repo. **In a public repo, never commit it**: his raw messages would be readable by anyone. Keep
it outside the repo, and say in one line that the list will not outlive the chat.

A project with its own asks check (Mondai's `ops/asks`) keeps its own rules. This list uses the same
format, so start it here, where dictation is cut properly, and run both checks.

## 2. Write the list

One row per separate thing he wants, in `ASKS.md`:

- Keep his wording in "His ask, short". "What it means" is your reading, in plain words.
- One piece can hold two asks: give it two rows. A question, a worry, a limit ("don't touch X"), a
  preference, a doubt about how something works, a skill he names and a "just confirm" are all asks. A
  correction replaces the ask it corrects: say so.
- Only thinking aloud and repeats go on a line such as `Context: S4, S9 (why he is asking, no request)`.
- Status is open, done, handed or his (only he can decide).

`A check <ASKS.md>` until it prints `ASKS OK`. It refuses a lost piece and a row that swallows more than
four, but it cannot tell whether a row understood him. Step 3 does that.

## 3. Have it read fresh

Start the asks-judge agent on the list (LIST), before the work when it is large or goes to other chats,
otherwise with the final judging. Where that agent is not installed, start a general agent with the text
of `agents/asks-judge.md` from this harness as its brief. Give it only the path to the list and to the
script. Never record a verdict yourself. Fix what it finds and have it read again.

## 4. Show him, then carry on

Give him the short list in the chat in plain words, grouped, with anything unclear marked. No S numbers,
ids or file paths. Do not wait for a yes: ask only when an unclear one would change the work, and one
question at most. For a small job, fold this into the final reply.

## 5. Split it, when it needs splitting

One chat leads: it holds the list and does not hand that over. Split only when parts can run apart.
Write the list first, then the briefs; no chat, session or agent starts on a brief without his exact words.
For each chat or agent, `A brief <ASKS.md> A1,A4` prints its asks with his exact words; add the files to
read and what to leave alone, then run `A brief-check <ASKS.md> <brief file>`. Every ask has one owner.
Mark the rows handed, with the chat's name. What comes back is checked against his words before a row
becomes done; a chat saying it is finished is not evidence.

## 6. Before saying done

New messages first: `A add <ASKS.md>`, with `--pick` for the ones that count. Then fill "Answered in"
and "Sufficient because" (an answer given in chat is saved beside the list as `reply.md`, so the judge
can open it), have the asks-judge judge each done row, and run
`A check <ASKS.md> --final`. Only `ASKS OK` there means nothing was missed. If something cannot pass,
name that ask and why in the reply. Tell him what was done per ask, what was not and what is his to
decide.

The rest of the harness still holds: unlazy's gates prove the work is right, this list proves it is
everything he asked. One of each, never two lists of the same thing.

<!-- Built from ops/asks in ritacompany/mondai. "Keep his wording" is after the capture skill in
alirezarezvani/claude-skills (MIT). -->
