---
date: 2026-12-20
topics: [private-memory]
plans: [2026-12-20-protect-the-core-dependency-boundary-d7e64c94ec.md]
issue: 'https://github.com/jfusco/project-memory/issues/141'
issues: ['https://github.com/jfusco/project-memory/issues/141']
---
# Protect the core dependency boundary

The old list of core folders omitted baseline. The new check classifies only the CLI, agents, viewer, MCP and Brain as adapters. An allowed project import and five rejected adapter imports exercise baseline and a previously unknown domain in [the architecture tests](../../tests/unit/tooling/architecture.test.ts). See the [working agreement](../../AGENTS.md) for independent review and recovery requirements.

[Issue 141](https://github.com/JFusco/project-memory/issues/141) · [Topic](../topics/private-memory.md)
