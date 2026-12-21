---
topics: [architecture]
plans: [2026-12-21-desktop-project-memory-stage-1-explicit-save-2c7e4059f3.md]
issue: 'https://github.com/jfusco/project-memory/issues/239'
issues: ['https://github.com/jfusco/project-memory/issues/239']
---

# Review a Desktop save without pasting a reference

The [Desktop skill](../../skills/project-memory-save/SKILL.md) carries a comparison from the approved handoff or previous save. The [Mac review](../topics/architecture.md#save-a-handoff-in-codex-desktop) checks it after local selection, shows fields that would disappear and requires approval of one replacement. This lets a person commit code between reviews while still detecting a competing save.

[Disposable task tests](../../tests/unit/agents/codex/save-request.test.ts) exercise creation, later updates, version conflicts and cancellation. [Transport tests](../../tests/unit/agents/codex/save-stdio.test.ts) cover overlapping calls and lost replies. The [supervised pilot](../plans/2026-12-21-desktop-project-memory-stage-1-explicit-save-2c7e4059f3.md) used a disposable project, an isolated store and Desktop 26.1215.61830.

## What the next chat received

After creation and a fresh resume, two separately approved saves on the same connection advanced one handoff to versions 2 and 3. The person compared a fresh number each time without transferring a reference. A different chat saw version 3 and saved version 4. The older chat stopped before final confirmation, and cancelling in the current chat left version 4 intact. A fresh chat resumed that version and saved version 5. The decision survived each update. Recording stayed off. There were no claims, grants or active manual reviews at the end.

Desktop sometimes grouped the fields under `replacement`, which the first build rejected before opening a window. Both layouts now use the same validation and review. The final live save used the flat layout. Synthetic tests cover the grouped layout, mixed inputs and stale comparisons.

Both tools used MCP 2025-06-18. The two consecutive saves took about 23 and 16 seconds through their last panels, inside the application’s two-minute limit. The test did not establish the host’s maximum timeout. The temporary tools, checkout, diagnostics and store were removed after verification.
