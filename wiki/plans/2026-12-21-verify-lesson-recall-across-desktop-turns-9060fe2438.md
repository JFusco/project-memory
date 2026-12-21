---
status: "partial"
executed: true
evidence: ["tests/unit/agents/codex/pilot.test.ts"]
source_tool: "codex"
source: "interactive/ordinary-desktop.md"
topics: ["lessons"]
digest: "9060fe24380cc9da850995d1235dfec927891d8eea744dfdada18388f74a3897"
---

# Verify lesson recall across Desktop turns

- Keep the app-created control separate. A shared process, tool discovery and a claimed turn ID do not identify an ordinary primary chat.
- Let the trusted supervisor supply the approved chat and host labels and independently attest each user submission. Keep the same task, existing grant and learning checks. Reject mismatched and retired turns.
- Exercise a later request on a verified checkpoint, including discovery before the first tool call, and check refusal paths with synthetic fixtures.
- Run a private ordinary Desktop pilot on an approved project. Compare tool use with an independently checked answer. Report skipped lookups separately from returned hints and verify cleanup.
