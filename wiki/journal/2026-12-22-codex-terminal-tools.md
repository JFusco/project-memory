---
topics: [architecture]
plans: [2026-12-22-bind-memory-tools-to-verified-codex-turns-0a2642045b.md]
issue: 'https://github.com/jfusco/project-memory/issues/309'
issues: ['https://github.com/jfusco/project-memory/issues/309']
---

# Bind memory tools to supervised Codex turns

The internal terminal adapter checks consent before preparing the tool list and checks the verified connection after launch. Disposable tests cover turn changes, revocation, replay, saving, reporting and recall. A supervisor still has to establish user presence and own the client throughout the chat.
