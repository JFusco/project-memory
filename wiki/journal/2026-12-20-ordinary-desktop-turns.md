---
topics: [lessons, architecture]
plans: [2026-12-21-verify-lesson-recall-across-desktop-turns-9060fe2438.md]
issue: 'https://github.com/jfusco/project-memory/issues/204'
issues: ['https://github.com/jfusco/project-memory/issues/204']
---

# Verify each Desktop turn before forwarding a tool call

[Issue 204](https://github.com/JFusco/project-memory/issues/204) extends the [supervised Desktop path](../topics/architecture.md#follow-one-automatic-handoff). A later user submission can keep the same task when its turn ID matches independent host approval. The app-created control keeps its one-turn limit.

The [tests](../../tests/unit/agents/codex/pilot.test.ts) cover a tool-list refresh before a later lookup, a successful continuation without saving, stale and retired IDs, and withdrawn approval. They also distinguish an approved answer without a lookup from an unresolved attempt after approval lapses. [Ordinary Desktop turns](../topics/lessons.md#ordinary-desktop-turns) describes what the host must verify. End-to-end ordinary client validation remains separate from this adapter check.
