---
topics: [lessons, architecture]
plans: [2026-12-20-observe-lesson-consultation-and-checked-outcomes-e5e9a62643.md]
issue: 'https://github.com/jfusco/project-memory/issues/189'
issues: ['https://github.com/jfusco/project-memory/issues/189']
---

# Observe what follows a lesson lookup

[Issue 189](https://github.com/JFusco/project-memory/issues/189) adds a temporary host evaluation for Phase 6B. The earlier trials showed that agents can check another source and still consult Project Memory. A right answer alone cannot tell us how they got there.

The [lesson guide](../topics/lessons.md#what-happened-after-a-lookup) explains the counters and the [architecture diagram](../topics/architecture.md#how-a-lesson-gets-back-to-an-agent) shows which steps belong to the host. The [synthetic import cases](../../tests/unit/agents/outcomes.test.ts) separate the method from correctness, including a lucky answer and an arithmetic error. The original proof stays unchanged. No feedback is written to project stores or exposed over MCP. No real client was enrolled.
