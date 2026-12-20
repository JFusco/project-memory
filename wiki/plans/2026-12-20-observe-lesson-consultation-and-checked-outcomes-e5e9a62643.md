---
status: "implemented"
executed: true
evidence: ["tests/unit/agents/outcomes.test.ts"]
source_tool: "codex"
source: "interactive/observe-outcomes.md"
topics: ["lessons"]
digest: "e5e9a62643e1dd3af9f20a964b29cf4a3456d69acab331ec2e864ac6bf30bcaf"
---

# Observe lesson consultation and checked outcomes

## Scope

For Phase 6B use a trusted, explicitly started evaluation of one local rule per connection on a saved task. Separate consultation, a matching return, an observed method and a checked answer. A second source is always allowed. Do not infer causality or collect agent self-reports.

## Design

Bind one attempt to a live connection, the selected task and checkpoint, a current Git revision, the project opt-in and a fixed test input. Only a distinct task's unambiguous local proof may count as a matching return. Require the actual recall path, including an independent replay for an earlier commit. Do not attribute shared text. Independently witness the method and grade the first submission. Keep incomplete evidence unknown. Invalidate a changed scope and block retries and late evidence. Keep only bounded in-memory totals. Add no storage, wire fields, ranking changes or rollout.

## Verification

Exercise disposable projects through the same peer and lesson tools as normal work. Include mixed sources, missing checks, lucky guesses, incorrect results, duplicate calls, revoked access, stale evidence and changed inputs. Verify no effect on normal recall, proof or approval. Update the wiki and verify the entire change independently before merging.
