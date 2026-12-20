---
status: "implemented"
executed: true
evidence: ["tests/unit/viewer/selected-task.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#149"
topics: ["private-memory"]
digest: "a6122d4906ff24d5b199c7c8bea34a46aa273429db80d21d5ba8a25d9cd127e8"
---

# Separate selected task lookup

Keep project routing in the existing viewer entry point and extract the rules for looking up a selected task. Test absent and replaced checkouts before and after the extraction.
