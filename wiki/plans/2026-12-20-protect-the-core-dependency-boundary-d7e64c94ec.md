---
status: "implemented"
executed: true
evidence: ["scripts/architecture.mjs and tests/unit/tooling/architecture.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#141"
topics: ["private-memory"]
digest: "d7e64c94ec9b1fad87a703e99490e7dababf54ee84a695b6b3c2ab419e1e74de"
---

# Protect the core dependency boundary

Keep new core domains independent of adapters. Exercise allowed and forbidden imports and document safe delivery, test maintenance and local cleanup.
