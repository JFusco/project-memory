---
status: "implemented"
executed: true
evidence: ["tests/unit/sessions/replacement.test.ts"]
source_tool: "codex"
source: "automatic-task-saves-1"
topics: ["architecture"]
digest: "eb9271761e8eab78910d7c18fb44fd4a388dfe6f4e75649b5e04460612675baf"
---

# Protect task instructions during automatic saves

Exercise a fresh receipt with missing fields and a conflicting decision. Keep the selected handoff intact until an operator approves a replacement. Preserve first saves and unchanged updates, check versions and receipts, and verify that pending changes cannot refresh lesson evidence.
