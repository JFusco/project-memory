---
status: "implemented"
executed: true
evidence: ["tests/mac/ProjectReadCheck.swift", "tests/unit/agents/desktop-empty.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#510"
topics: ["architecture"]
digest: "5d8bddbc8e6fea5b898a441946c5d1849b4dd9c118d4bb3a527e544d4a1591ba"
---

# Simplify Mac project navigation and lesson discovery

Keep one navigation rail and align native panes at launch and minimum sizes.
Make project names open activity summaries, while opening private lessons
continues to require explicit, verified folders. Give Desktop drafts a
dedicated destination and distinguish missing setup from an empty queue.

Keep the project comparison matrix. In the client view show permanently
visible, indented project rows with the recency and count columns inset.
Use native gesture progress for transient directional feedback and restore
safe window destinations with breadcrumbs. Verify with disposable projects.
