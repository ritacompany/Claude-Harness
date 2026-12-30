# Gates: miss nothing

OWNS: .unlazy/miss-nothing/**, skills/miss-nothing/**, agents/asks-judge.md, hooks/miss-nothing.mjs, hooks/assess-sent.mjs, tests/miss-nothing-cases.mjs

Scope (his words, 30 Dec 2026): "if I could just say something simple and it would know to reference so I didn't have to say the whole thing"; "im going to have a hard time remembering "miss nothing" is the key at first".

- [ ] G1: planted mistakes are caught (a lost piece, one vague row over a dictated message, an unjudged or stale done row, a summary in place of his words in a brief) and clean lists pass
  CHECK: node tests/miss-nothing-cases.mjs
  EXPECT: MISS NOTHING OK

- [ ] G2: it starts from the way he already says it and from a long message, with no key phrase to remember, and stays quiet on ordinary messages; a short "here's a repo, thoughts?" now brings the judging rule
  CHECK: node tests/assess-sent-cases.mjs
  EXPECT: ASSESS SENT OK

- [ ] G3: installs with the rest of the harness
  CHECK: bash tests/run.sh
  EXPECT: HARNESS TESTS OK

- [ ] G4: the rules file, preferences, zips and copy checks still pass
  CHECK: for p in claudemd preferences skills zips copy; do node tests/hygiene-build-checks.mjs $p || exit 1; done; echo HYGIENE OK
  EXPECT: HYGIENE OK

- [x] G5: run on his real dictated messages, kept out of this public repo, every message splits into short pieces with no word lost, and a fresh reader finds asks a deliberately thin list left out
  EVIDENCE: 30 Dec 2026: 44 of his messages (13,973 words) cut with no word lost and no piece over 28 words; the longest single "sentence" before was 756 words. On his messages in this chat, a list with 6 asks left out or bent passed the script and the fresh reader named all of them. On my own careful list it found two I had missed. The messages stay out of this repo because it is public.
