---
topics: [lessons]
plans: [2026-12-21-use-one-lesson-workflow-across-verified-clients-db36deba4b.md]
issue: 'https://github.com/jfusco/project-memory/issues/214'
issues: ['https://github.com/jfusco/project-memory/issues/214']
---

# Share task and lesson guidance across four clients

[Issue 214](https://github.com/JFusco/project-memory/issues/214) aligns the [project instructions](../../AGENTS.md#when-project-memory-offers-task-tools) and [learning-enabled MCP instructions](../../server/mcp/lessons.ts). The [shared workflow](../topics/lessons.md#shared-client-workflow) covers read-only requests and meaningful progress. The [connection test](../../tests/unit/agents/lesson-workflow.test.ts) exercises all four client identities after verification. It does not measure live model behavior or enroll a client.

A shallow pattern can skip nested suites. The [inventory check](../../AGENTS.md#committed-test-inventory) compares the test script and the Git tree at one revision. A disposable repository with two revisions confirmed that recursive discovery included nested tests and excluded unrelated paths, staged changes and untracked files. This guidance is available without private access.
