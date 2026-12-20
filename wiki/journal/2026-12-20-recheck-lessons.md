---
topics: [lessons, lesson-instructions, architecture]
plans: [2026-12-20-recheck-local-lessons-on-a-later-commit-a287faaaa4.md]
issue: 'https://github.com/jfusco/project-memory/issues/184'
issues: ['https://github.com/jfusco/project-memory/issues/184']
---

# Recheck earlier project lessons after a commit

In [issue 184](https://github.com/JFusco/project-memory/issues/184), a documentation-only commit hid a still-useful lesson. The [local recall path](../topics/lessons.md#reuse-after-a-commit) now allows a trusted host to repeat a reviewed check on a later commit. A new import with overlapping pages demonstrates why an old fix can become wrong. The [architecture map](../topics/architecture.md#how-a-lesson-gets-back-to-an-agent) shows where the check runs. The [project instructions](../topics/lesson-instructions.md) encourage early consultation and independent verification.

Four disposable trials used Claude Code with Fable 5.2 High and Codex CLI with GPT-6.2 Sol High. Each client tried both conditions. All four requested recall before the simulated vendor reference, consulted that reference too and submitted a locally checked correct result. Both documentation changes yielded the reviewed hint. Both changed deliveries withheld it. These observations cover one synthetic problem and a prepared test host with verified rules, a selected task and its first checkpoint. They establish neither general model reliability nor deployment to real projects. There is no feedback tracking or Phase 6B work in this change.
