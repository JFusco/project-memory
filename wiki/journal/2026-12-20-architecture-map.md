---
date: 2026-12-20
topics: [private-memory]
plans: [2026-12-20-trace-project-memory-requests-across-domains-3749426069.md]
issue: 'https://github.com/jfusco/project-memory/issues/167'
issues: ['https://github.com/jfusco/project-memory/issues/167']
---
# Trace Project Memory requests across domains

The [architecture map](../topics/architecture.md) distinguishes three ways to reach a handoff, the separate activity timeline and two choices for lesson reuse. Its source links let a reader check conditions that a single arrow cannot express. The diagrams trace MCP calls and the return of a requested hint. Neither a save nor a read proves that an agent used a hint successfully. Both diagrams were rendered locally and checked against the dispatchers and domain operations. No runtime access changes.

[Issue 167](https://github.com/JFusco/project-memory/issues/167) · [Topic](../topics/private-memory.md)
