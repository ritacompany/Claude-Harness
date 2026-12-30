# Gates: miss nothing

OWNS: .unlazy/miss-nothing/**, skills/miss-nothing/**, agents/asks-judge.md, hooks/miss-nothing.mjs, hooks/assess-sent.mjs, tests/miss-nothing-cases.mjs

Scope (his words, 30 Dec 2026): "if I could just say something simple and it would know to reference so I didn't have to say the whole thing"; "im going to have a hard time remembering "miss nothing" is the key at first".

- [x] G1: planted mistakes are caught (a lost piece, one vague row over a dictated message, an unjudged or stale done row, a summary in place of his words in a brief) and clean lists pass
  CHECK: cd ../.. && node tests/miss-nothing-cases.mjs
  EXPECT: MISS NOTHING OK
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/claude-harness/.unlazy/miss-nothing; path=b56771522cfc/16 entries; EXPECT=matched; output-sha256=0386dfa9ffb2ee8c4142a1f0da3c13214af4ceda3f705e051e07343370aa8114; output-bytes=16

- [x] G2: it starts from the way he already says it and from a long message, with no key phrase to remember, and stays quiet on ordinary messages; a short "here's a repo, thoughts?" now brings the judging rule
  CHECK: cd ../.. && node tests/assess-sent-cases.mjs
  EXPECT: ASSESS SENT OK
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/claude-harness/.unlazy/miss-nothing; path=b56771522cfc/16 entries; EXPECT=matched; output-sha256=f49d3910f6b920d7829ea6add3714ded9ae7ee8d5c164325e2b095bedb7ca92a; output-bytes=15

- [x] G3: installs with the rest of the harness
  CHECK: cd ../.. && bash tests/run.sh
  EXPECT: HARNESS TESTS OK
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/claude-harness/.unlazy/miss-nothing; path=b56771522cfc/16 entries; EXPECT=matched; output-sha256=b00401f5ca40cef9aa30ac467f47d6349b76fbf30c6231ee0662be8fe2382848; output-bytes=1541

- [x] G4: the rules file, preferences, zips and copy checks still pass
  CHECK: cd ../.. && for p in claudemd preferences skills zips copy; do node tests/hygiene-build-checks.mjs $p || exit 1; done; echo HYGIENE OK
  EXPECT: HYGIENE OK
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/claude-harness/.unlazy/miss-nothing; path=b56771522cfc/16 entries; EXPECT=matched; output-sha256=eb4c9d5fa0f1e73a5531c1f20507ad4db5cba62baa41835d1a6f6576f8e638f2; output-bytes=148

- [x] G5: run on his real dictated messages, kept out of this public repo, every message splits into short pieces with no word lost, and a fresh reader finds asks a deliberately thin list left out
  EVIDENCE: 30 Dec 2026: 44 of his messages (13,973 words) cut with no word lost and no piece over 28 words; the longest single "sentence" before was 756 words. On his messages in this chat, a list with 6 asks left out or bent passed the script and the fresh reader named all of them. On my own careful list it found two I had missed. The messages stay out of this repo because it is public.
