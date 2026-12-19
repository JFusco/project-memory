---
status: "implemented"
executed: true
evidence: ["tests/unit/handoffs/mutations.test.ts", "tests/unit/handoffs/settlement.test.ts"]
source_tool: "codex"
source: "First-message plan, handoff-mutations"
topics: ["private-memory"]
digest: "e0e2a1f0f74f5e828a939fe31f58958bc172dfd9d8d943b5039cb11ed124a8ef"
---

# Keep selection versions consistent on record changes

Correcting the selected checkpoint updates its identifier. Claiming or forgetting it clears the selection while advancing its version. Make the shared operation responsible for each change and retain ordinary behavior for unselected records.

Test both existing entry paths, failed commits, lost replies, contention, search and stale saves. Keep expiry policy unchanged.
