---
topics: [lessons, architecture]
plans: [2026-12-20-check-lesson-recall-in-one-supervised-desktop-turn-6b8ae961cf.md]
issue: 'https://github.com/jfusco/project-memory/issues/199'
issues: ['https://github.com/jfusco/project-memory/issues/199']
---

# Scope recall checks to one supervised Desktop turn

[Issue 199](https://github.com/JFusco/project-memory/issues/199) adds a [Desktop entry point](../topics/architecture.md#follow-one-automatic-handoff) to the existing consultation path. A shared application process alone cannot identify the approved chat. The host supplies independent launch evidence and the adapter checks every tool invocation against it.

The [pilot procedure](../topics/lessons.md#supervised-desktop-pilot) separates tool discovery from lesson delivery. The [synthetic checks](../../tests/unit/agents/codex/pilot.test.ts) exercise independent permissions, task isolation and changes to the verified launch. No launcher or client settings ship with this change.
