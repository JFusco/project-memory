---
status: "implemented"
executed: true
evidence: ["server/agents/unassigned-review.ts", "tests/unit/agents/unassigned-review.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#340"
topics: ["architecture", "lessons"]
digest: "9438fc7badfa47e778d929ff41e5166aec9f8e367853e7b856db7a049659096d"
---

# Confirm a private lesson on this Mac

Allow an internal native decision for an unassigned suggestion. Validate the checkout, saved folder, learning period and reviewed fields before the first write. Reject conflicting pending or saved text without consuming an existing proposal. Preserve all writer approvals and use the existing private reader and Forget operation. Exercise cancellation, changed destinations and rollback on disposable stores. Keep client intake and UI wiring separate.
