---
name: verify-claims
description: Independent claim check for a researched write-up. Extracts every factual claim from a draft (a taste library entry, a research note, any text that cites sources), hands only the claims, questions and source links to the claim-verifier agent in a fresh context, and reports which claims the sources support, contradict or cannot confirm. Use after writing a taste entry and before its row enters INDEX.md, and when he says verify the claims, fact check this, check the sources or did you make anything up. Not for style or wording review.
---

<!-- Adapted from verify-claims in pedrohcgs/claude-code-my-workflow (MIT, Copyright (c) 2026
Pedro H. C. Sant'Anna). Changed for design research and the taste library. -->

# Verify claims

The point is independence: the checker never sees the draft, so it answers each question from the
sources alone and cannot be talked into agreeing.

## 0. Before starting

Confirm the draft exists, it lists sources (a `## Sources` section or inline links), and the
`claim-verifier` agent is available (`~/.claude/agents/claim-verifier.md`, installed by the harness).
If any is missing, say so and stop. Never fall back to checking the claims yourself: that is the
same context that wrote them.

## 1. Extract claims

Read the draft and list every factual assertion:

| Type | Example |
| --- | --- |
| Attribution | "Cloud Four swaps a #ddd border for rgba(0, 0, 0, 0.135)" |
| Value or number | "WCAG requires 3:1 for non-text contrast" |
| Mechanism | "a low alpha border composites over its surface, so it always lands darker" |
| Named thing | a spec, property, tool feature, person or term and what it means |
| Platform behaviour | "Safari does not support text-wrap: pretty" |

For an attribution, capture the pair: which source, and what the draft says it says. The check is
whether the source says that, not only whether the source exists.

Skip: design judgment ("this reads calmer"), His take, Related, and starting values the draft
presents as its own suggestion. Note how many were skipped and why.

## 2. One question per claim

Specific and answerable from the cited source alone. "What alpha value does the Cloud Four article
use for the border, and on what background does it match #ddd?"

## 3. Spawn claim-verifier in a fresh context

```
Agent: subagent_type=claim-verifier   (never a fork; a fork inherits the draft)
Prompt: the sources list, then the claims table with source_hint and verification_question.
        Not the draft. Not your reasoning about it.
```

For a long entry, split into batches of about 15 claims, one verifier each, launched together.

If the session says the claim-verifier agent type is not found (it was installed after the session
started), spawn a general-purpose agent instead, fresh and never a fork, whose prompt is the body
of `~/.claude/agents/claim-verifier.md` followed by the request. It is the same independent check.

## 4. Reconcile and record

- FAIL (any HIGH-WARN): fix the claim from the evidence or cut it, then re-run the check on the
  changed claims. The entry is never called verified while a HIGH-WARN stands.
- PARTIAL (MED-WARN only): retry the affected claims once.
- LOW-WARN: keep the claim only if another listed source backs it; otherwise cut or soften it and
  say what could not be confirmed.

For a taste entry, write the result into its header as one line, which `taste/check.mjs` requires:

```
- claims checked: <date>, <N> claims, PASS | PARTIAL (<what is left>)
```

Then report to him in plain words: how many claims, how many fixed or cut, anything that could not
be confirmed.
