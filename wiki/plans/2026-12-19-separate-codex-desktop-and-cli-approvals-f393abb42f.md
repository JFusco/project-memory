---
status: "implemented"
executed: true
evidence: ["tests/unit/agents/desktop.test.ts", "tests/unit/sessions/connection.test.ts"]
source_tool: "codex"
source: "First-message plan, desktop-grants"
topics: ["private-memory"]
digest: "f393abb42fc006a835810f085f4f0f23b4119a8fdab72c0f21d2a96f0efbbdc7"
---

# Separate Codex Desktop and CLI approvals

Allow the trusted launcher to distinguish Codex Desktop from Codex CLI for grants and proof checks. Keep one native thread reservation across both clients. Verify independent grants, a fresh approved handoff and refusal on a client change. Keep the schema and manual workflow intact.
