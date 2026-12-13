---
status: "implemented"
executed: true
evidence: ["server/agents/hook.ts", "tests/unit/baseline/connection.test.ts"]
source_tool: "codex"
source: "Private executed plan retained locally"
topics: ["private-memory"]
digest: "37f3f1606a7434853d7f59b8361733b9d2b1800dc336ffa9f53bb7fe6b5b78b9"
---

# Preserve desktop baseline delivery at startup

1. Compare first-prompt recall against approved revisions without including the answers. Use an isolated checkout to distinguish event handling from client timing.
2. Treat an empty generation ID as absent only on desktop session start. Preserve native identity, workspace, interactive and duplicate checks.
3. Exercise both desktop paths and malformed events, verify the existing terminal behavior, and document what happens when startup is skipped.
