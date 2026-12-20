---
topics: [private-memory]
plans: [2026-12-19-match-desktop-title-replies-9699d4cffb.md]
issue: 'https://github.com/jfusco/project-memory/issues/96'
issues: ['https://github.com/jfusco/project-memory/issues/96']
---

# Match desktop title replies

The desktop clients can reuse a tool server across conversations. The shared responder now returns only an incomplete list. An independent launcher can supply a title offer on a verified private callback when the server, chat, turn and call match. A missing or expired match leaves the chat unbound.

The [adapter checks](../../tests/unit/agents/cursor/reply.test.ts) exercise interleaved approvals and withdrawal. The [private memory topic](../topics/private-memory.md) records the trust boundary. This change installs no integration.
