# Gates: miss nothing

OWNS: .unlazy/miss-nothing/**, skills/miss-nothing/**, agents/asks-judge.md, hooks/miss-nothing.mjs, hooks/assess-sent.mjs, tests/miss-nothing-cases.mjs

Scope (his words, 30 Dec 2026): "if I could just say something simple and it would know to reference so I didn't have to say the whole thing"; "im going to have a hard time remembering "miss nothing" is the key at first".

- [x] G1: planted mistakes are caught (a lost piece, one vague row over a dictated message, an unjudged or stale done row, a summary in place of his words in a brief) and clean lists pass
  CHECK: cd ../.. && node tests/miss-nothing-cases.mjs
  EXPECT: MISS NOTHING OK
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/claude-harness/.unlazy/miss-nothing; path=177eeee92d59/16 entries; EXPECT=matched; output-sha256=0386dfa9ffb2ee8c4142a1f0da3c13214af4ceda3f705e051e07343370aa8114; output-bytes=16

- [x] G2: it starts from the way he already says it and from a long message, with no key phrase to remember, and stays quiet on ordinary messages; a short "here's a repo, thoughts?" now brings the judging rule
  CHECK: cd ../.. && node tests/assess-sent-cases.mjs
  EXPECT: ASSESS SENT OK
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/claude-harness/.unlazy/miss-nothing; path=177eeee92d59/16 entries; EXPECT=matched; output-sha256=f49d3910f6b920d7829ea6add3714ded9ae7ee8d5c164325e2b095bedb7ca92a; output-bytes=15

- [x] G3: installs with the rest of the harness
  CHECK: cd ../.. && bash tests/run.sh
  EXPECT: HARNESS TESTS OK
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/claude-harness/.unlazy/miss-nothing; path=177eeee92d59/16 entries; EXPECT=matched; output-sha256=2d77c9cd33148c17d08e81d51b21155ec5e49335893a2fb8e092cab7c3203e42; output-bytes=1607

- [x] G4: the rules file, preferences, zips and copy checks still pass
  CHECK: cd ../.. && for p in claudemd preferences skills zips copy; do node tests/hygiene-build-checks.mjs $p || exit 1; done; echo HYGIENE OK
  EXPECT: HYGIENE OK
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/claude-harness/.unlazy/miss-nothing; path=177eeee92d59/16 entries; EXPECT=matched; output-sha256=9e30852abf03289bab85c37214885f3652771b92772ae9920f937be101eaef60; output-bytes=148

- [x] G6: it runs on every message at a fitting size (his words, 1 Jan 2027: "why don't we just make it always happen"): in fresh chats carrying only these rules, a dictated message with many asks gets every one answered with a list made unasked, and a one line ask gets no list and no mention
  EVIDENCE: 1 Jan 2027: two headless chats in a made up project, rules only, nothing else said. The dictated message (98 words, no full stops, seven asks) got a list in a temporary folder unasked, all seven answered, the header left alone as told, nothing of the list left in the project; 24 seconds. The one line ask got no list and no mention; 9 seconds. One run of each, so it shows the rule works, not how often.

- [x] G5: run on his real dictated messages, kept out of this public repo, every message splits into short pieces with no word lost, and a fresh reader finds asks a deliberately thin list left out
  EVIDENCE: 30 Dec 2026: 44 of his messages (13,973 words) cut with no word lost and no piece over 28 words; the longest single "sentence" before was 756 words. On his messages in this chat, a list with 6 asks left out or bent passed the script and the fresh reader named all of them. On my own careful list it found two I had missed. The messages stay out of this repo because it is public.
