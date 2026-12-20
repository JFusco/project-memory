---
status: "implemented"
executed: true
evidence: ["tests/unit/handoffs/claim.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#158"
topics: ["private-memory"]
digest: "9a9dc56327258d19956769487a003f867133094c9a72a823755c7aafb3b942a4"
---

# Check claim denials precisely

Preserve distinct isolation and concurrency cases while requiring the expected cause of each refusal. Test a valid session alongside each invalid scope.
