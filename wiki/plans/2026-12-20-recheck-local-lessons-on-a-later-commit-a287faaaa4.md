---
status: "implemented"
executed: true
evidence: ["tests/unit/agents/recheck.test.ts"]
source_tool: "codex"
source: "interactive/commit-recheck.md"
topics: ["lessons"]
digest: "a287faaaa42e949b69b2616d82e0b0732c608a3201f9d778691b551f398616d6"
---

# Recheck local lessons on a later commit

## Scope

After the Phase 6A.1 smoke test, make useful local lessons available to authorized tasks on later commits. Keep Phase 6B, real recording, installation and release on hold. Preserve the v1 protocol, existing approvals and retention periods.

## Decision

Prefer current proofs. Require an undisputed, retained source in this checkout, an exact signal, a single reviewed rule fit for read-only replay and a verifiable ancestor. Reproduce the failed method and checked fix on the current revision outside the store transaction. Require the original method to fail and the replacement to pass on independent evidence. Bound the work and check authority, source eligibility, catalog, selected checkpoint and revision again before delivery. Never persist a borrowed proof, refresh its lifetime or infer relevance from a file extension.

Use AGENTS.md to encourage consultation before outside research and verification against current behavior. Keep other sources available. Instructions cannot opt a project in or turn a hint into a verified result.

## Evidence

Use focused tests with synthetic Git histories, including a documentation-only change, invalidated behavior, uncertain ancestry, unsupported or stale checks, changing permissions, invalidation during replay and unchanged sharing. Exercise the real lesson transport with separate disposable tasks. Verify the full repository, review independently, check the current pull request head, merge and clean up.
