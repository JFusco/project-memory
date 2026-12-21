---
topics: [lessons]
plans: [2026-12-21-use-consistent-lesson-labels-4774330239.md]
issue: 'https://github.com/jfusco/project-memory/issues/208'
issues: ['https://github.com/jfusco/project-memory/issues/208']
---

# Choose consistent labels when saving and looking up a lesson

An agent diagnosing test discovery with a search can choose a different operation from the agent that reported the failure. [Issue 208](https://github.com/JFusco/project-memory/issues/208) adds the same field descriptions to both [lesson tools](../topics/lessons.md#version-1). The service still requires an exact pair. This keeps unrelated hints out of the result.

The [catalog test](../../tests/unit/mcp/lessons.test.ts) checks both tools. The [lookup test](../../tests/unit/lessons/recall.test.ts) checks all 48 pairs against one verified rule. See [evaluation](../topics/lessons.md#what-happened-after-a-lookup) for the distinction between a tool call and a match.
