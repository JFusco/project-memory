---
status: "implemented"
executed: true
evidence: ["server/agents/proposal-session.ts", "tests/mac/codex-proposal.mjs"]
source_tool: "codex"
source: "issue-427"
topics: ["architecture"]
digest: "dae45964adfd2f5005aa72d4b4a2b5c4f761f49e1566de53c680454d22058614"
---

# Keep CLI proposals available during identity checks

1. Reproduce the early disconnect by slowing the identity check on a signed disposable connection. Test discovery before a call and confirm the resulting inbox state separately.
2. Bound the initial CLI identity wait before a mode is known. Allow extra time for direct Codex authorization only before a ticket is issued. Never repeat a request or change a reservation deadline.
3. Check delayed and expired replies, the ordinary Claude path, recall, Grok confirmation and Desktop. Qualify real foreground delivery separately after installation.
