---
date: 2026-12-20
topics: [private-memory]
plans: [2026-12-20-separate-hook-event-normalization-536529df5f.md]
issue: 'https://github.com/jfusco/project-memory/issues/144'
issues: ['https://github.com/jfusco/project-memory/issues/144']
---
# Separate hook event normalization

The [dispatcher](../../server/agents/hook.ts) checks the launch, event and workspace before calling [normalization](../../server/agents/normalize.ts). The first [synthetic checks](../../tests/unit/agents/normalize.test.ts) pin the desktop fallback, prompt identity and supplied tool identifiers. Observation and first-context delivery still use the existing entry point.

[Issue 144](https://github.com/JFusco/project-memory/issues/144) · [Topic](../topics/private-memory.md)
