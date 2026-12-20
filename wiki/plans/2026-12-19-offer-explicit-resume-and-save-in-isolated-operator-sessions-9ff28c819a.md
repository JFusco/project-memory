---
status: "implemented"
executed: true
evidence: ["tests/unit/sessions/manual.test.ts", "tests/unit/mcp/manual.test.ts"]
source_tool: "codex"
source: "First-message plan, manual-handoffs"
topics: ["private-memory"]
digest: "9ff28c819a18805afe05eef45908398bfbe34d1d9eeb1387d27bac1609776e7c"
---

# Offer explicit resume and save in isolated operator sessions

Keep existing history, checkpoint and baseline tools intact. Expose two handoff actions to the operator and a separately supervised local stdio peer. Require a fresh confirmation outside tool arguments and use only the version observed on that connection. Check denial, revocation, loss and competition with disposable terminals. Leave automatic use off.
