---
status: "implemented"
executed: true
evidence: ["tests/unit/agents/first-message.test.ts", "tests/unit/agents/titles.test.ts", "tests/unit/mcp/serve.test.ts"]
source_tool: "codex"
source: "First-message plan, chat-availability"
topics: ["private-memory"]
digest: "6af10a54c4e6c1d95618c22aab66ab7d1ae91538629e96071525c31b6005430e"
---

# Signal availability on a verified chat

Supply a fixed startup message for the approved automatic connection. Point to the existing first-message rule. Keep initialization idle, return no private content, check access on every request and preserve manual and baseline behavior. Verify using synthetic fixtures.
