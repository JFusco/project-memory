---
topics: [architecture]
plans: [2026-12-21-desktop-project-memory-stage-1-explicit-save-2c7e4059f3.md]
---

# Review a Desktop save without pasting a reference

The [Desktop skill](../../skills/project-memory-save/SKILL.md) carries a comparison from the approved handoff or previous save. The [Mac review](../topics/architecture.md#save-a-handoff-in-codex-desktop) checks it after local selection, shows fields that would disappear and requires approval of one replacement. This lets a person commit code between reviews while still detecting a competing save.

[Disposable task tests](../../tests/unit/agents/codex/save-request.test.ts) exercise creation, later updates, version conflicts and cancellation. [Transport tests](../../tests/unit/agents/codex/save-stdio.test.ts) cover overlapping calls and lost replies. The [plan](../plans/2026-12-21-desktop-project-memory-stage-1-explicit-save-2c7e4059f3.md) includes a separate supervised Desktop pilot.
