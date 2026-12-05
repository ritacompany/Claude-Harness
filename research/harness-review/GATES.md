# Gates: the project kit (his words at the point of making)

Scope: a kit any project repo can carry, so every chat (cloud included) files his words verbatim,
hands the model the card for its kind of work with his words before the first change, and holds a
brief to another agent that lacks them; proven in fresh chats on a writing case and a building case.

- [x] G1: the kit's planted cases pass (filing, holds, release, sources, new words, briefs, cap, broken config, installer keeps project hooks and adds no duplicates)
  CHECK: node tests/kit-cases.mjs
  EXPECT: KIT CASES OK
  EVIDENCE: KIT CASES OK, 5 Dec 2026
- [x] G2: the existing harness tests still pass
  CHECK: bash tests/run.sh && node tests/turn-check-cases.mjs
  EXPECT: TURN CASES OK
  EVIDENCE: HARNESS TESTS OK and TURN CASES OK, 5 Dec 2026
- [x] G3: fresh chats with the kit meet every ask from an earlier chat on writing and on building, and fresh chats without it miss at least one
  CHECK: node research/kit-proof/check.mjs
  EXPECT: PROOF OK
  EVIDENCE: PROOF OK; C 4 of 4 runs at 5 of 5, A 0 of 4, B 2 of 4 (failed both essays)
- [x] G5: the relay and the transcript backfill pass their planted cases (chat opened outside the project, full paths, his messages recovered from the transcript, filed once, stands aside inside the project)
  CHECK: node tests/kit-relay-cases.mjs
  EXPECT: RELAY CASES OK
  EVIDENCE: RELAY CASES OK, 5 Dec 2026
- [x] G6: on a computer setup (personal layer installed, cloud settings stripped), fresh chats opened in the project and in the folder above it meet every ask, writing and building
  CHECK: node research/kit-proof/check.mjs
  EXPECT: COMPUTER PROOF OK
  EVIDENCE: COMPUTER PROOF OK, 8 of 8 at 5 of 5 on the final round
- [ ] G7: the plugin route tried in Cowork
  EVIDENCE: pending; needs his account and Cowork
- [ ] G4: installed in the portfolio and seen in a real portfolio chat
  EVIDENCE: pending his yes; nothing reaches a project until he says so
