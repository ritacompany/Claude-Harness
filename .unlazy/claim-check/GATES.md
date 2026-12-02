# Gates: claim check built into taste research

Scope: an independent claim checker exists, is installed by the harness and is required by the
taste library before an entry counts as researched.

- [x] G1: claim-verifier agent and verify-claims skill are in the harness and linked on this Mac
  EVIDENCE: agents/claim-verifier.md and skills/verify-claims/SKILL.md; ~/.claude links checked 2 Dec 2026
- [x] G2: install.sh links agents and the harness tests prove it
  EVIDENCE: tests/run.sh "the claim verifier agent is linked" pass, HARNESS TESTS OK
- [x] G3: taste/check.mjs fails an entry without a claims checked line (negative control run)
  EVIDENCE: removing the line from alpha-borders printed "has no claims checked line"; restored, passed
- [x] G4: a real run of the checker on an entry with no check on record returns a report
  EVIDENCE: concentric-radius 12 claims PASS (fallback route), multiply-blending 11 claims PASS (claim-verifier by name); fixes applied in swipe
- [x] G5: both repos committed and pushed
  EVIDENCE: swipe and claude-harness show main...origin/main with nothing ahead, 2 Dec 2026
