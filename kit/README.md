# The project kit

The part of the harness that goes into each project repo, so it runs in every chat: on a computer
and in cloud sessions. Cloud sessions run only the hooks a repo carries, so anything that must hold
everywhere lives here and not in `~/.claude`.

## What it does

It puts his words and the right way of working in front of the model while the work is being made,
instead of checking the work afterwards.

| Hook | When | What happens |
| --- | --- | --- |
| `words.mjs` | Every message he sends | Files the message verbatim under the workstream it is about (`.claude/harness/words/<name>.md`, kept in git). While a chat is working in a workstream, it puts that kind of work's card back in view with the new message. |
| `first-touch.mjs` | Before the first change to a workstream's files in a chat, and again after he says something new about it | Holds the change once and hands over the card for that kind of work, the sources to read first and his words (this chat's, then earlier chats'). The change goes through once the sources have been opened. |
| `brief.mjs` | Before work is handed to another agent or chat | Holds a brief that does not carry his words verbatim, the words file and the sources. `node .claude/harness/bin/words.mjs <name>` prints the block to paste. A brief that owns no workstream says `Owns: none (<reason>)`. |

Every hook gives way after three holds of the same thing in one chat, so it can never trap a chat,
and lets everything through when the config is missing or broken. Each run is logged to
`.claude/harness/state/log.jsonl` (not kept in git).

## Kinds of work

One card per kind of work in `modes/`: `writing`, `story`, `build`, `design`, `research`. Each says
what good looks like and how that kind of work is done. A project can rewrite a card for itself;
the installer keeps a card the project has changed. A new kind of work is a new card file and a
`mode` value; nothing else changes.

## Install into a project

```bash
node ~/Code/claude-harness/kit/install.mjs <project folder>
```

Then name the project's workstreams in `.claude/harness/workstreams.json`:

```json
{ "workstreams": [
  { "name": "cs3", "mode": "story", "paths": ["reference/design-system-cs/**"],
    "match": ["cs3"], "read_first": ["reference/design-system-cs/restart/AUDIENCE.md"],
    "notes": "One line on what this work is and who it is for." }
] }
```

`examples/portfolio.json` is a drafted config for the portfolio. Commit both. The kit works from the
next new chat in that project: Claude Code reads hooks when a chat starts, so a chat that was
already open keeps the hooks it started with.

## Test

`node tests/kit-cases.mjs` plants each case (filing, holds, release, sources, new words, briefs,
the cap and broken config) and prints `KIT CASES OK`. `research/kit-proof/` holds the fresh chat
proof: real headless chats in a scratch project, with and without the kit.
