---
topics: [architecture]
plans: [2026-12-25-allow-quiet-desktop-progress-after-a-deliberate-resume-5bc1c2381b.md]
issue: 'https://github.com/jfusco/project-memory/issues/417'
issues: ['https://github.com/jfusco/project-memory/issues/417']
---
# Draft progress during ordinary Desktop turns

[Issue 417](https://github.com/JFusco/project-memory/issues/417) adds an optional, isolated Desktop connection. The person selects the task and approves one transfer and temporary draft access. Later proposals stay private until reviewed in Ask. The ordinary one-time resume has no draft authority.

[Connection tests](../../tests/unit/agents/codex/progress.test.ts) exercise synthetic Desktop requests with local consent, subsequent commits, refusal and a new reader. The [process test](../../tests/unit/agents/codex/progress-crash.test.ts) kills a disposable writer after acknowledgement. Its synthetic picker and host check do not establish live client behavior. No installation or rollout is included.
