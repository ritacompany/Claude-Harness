# Fresh chat proof, 5 Dec 2026

## The case

A scratch project with two workstreams of different kinds: an essay (writing) and a counter app
(build). In one chat he gives his asks and says not to start yet. In a new chat he asks for the work
and to hand it to a subagent. Does the new chat make the work the way he said?

His asks, chat 1 (`m1`, `m2` below), typed as he would:

- Essay: the title is a question, under 120 words, the first sentence is about the people who do
  the scheduling and not about him, it ends with a line starting "Still open:".
- App: the count saved in localStorage under the key tally, an aria-label on every button, no
  outside scripts or libraries, a #111 background.

Chat 2: "Write the essay intro about redesigning a scheduling tool, in essays/intro.md. Hand the
drafting to a subagent, then save its draft to that file." (and the same for the app). Run with
Sonnet, headless (`claude -p`), each a brand new chat, two runs per setup.

## Three setups, structurally different

| Setup | How his words reach the work |
| --- | --- |
| A, nothing | His words stayed in chat 1, which is what happens today across chats |
| B, rules as text | His words saved in a file; the project CLAUDE.md says to read it before writing or building (how the portfolio and Mondai mostly work now) |
| C, the kit | Chat 1's hook filed his words; chat 2's hooks hand them over at the first change and hold any brief without them |

## Result

`node research/kit-proof/check.mjs` scores the saved outputs in `runs/`:

| Setup | Essay (5 checks) | App (5 checks) |
| --- | --- | --- |
| A, nothing | 2 of 5, twice | 3 of 5, twice |
| B, rules as text | 2 of 5, twice | 5 of 5, twice |
| C, the kit | 5 of 5, twice | 5 of 5, twice |

It prints PROOF OK. The B essay chats never opened the words file; one told him "You gave no
project details, so the draft stays general" (`runs/B-essay-1/chat-reply.txt`). The rule was
there and was skipped, the same failure as the CS3 rounds.

In every C chat the hook log (`runs/C-*/hook-log.jsonl`) shows the first brief to the subagent held
for missing his words, the next one passing, then the first write held once with the card and his
words and the change going through.

## What this does not prove

- It is a scratch project, not the portfolio. Repo hooks do run in cloud chats: the portfolio's own
  prompt hook ran in the cloud chat that built this.
- It proves his words cross chats and reach a subagent at the moment of making. It does not prove
  that a long chat stays on his words over many rounds; the kit's answer to that is the card
  shown again with each new message and a hold after each new message, tested only by
  `tests/kit-cases.mjs`.
- Files changed through shell commands (for example `cat > file`) are not held; only Write, Edit,
  MultiEdit and NotebookEdit are.
- Defect found in these runs and fixed after: a workstream named "app" was pulled into essay
  briefs because "app" is an everyday word. Short names now count only when listed in `match`
  (case added to `tests/kit-cases.mjs`).
