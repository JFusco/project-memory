---
topics: [lessons]
plans: [2026-12-21-test-a-direct-synthetic-handoff-in-codex-desktop-835769b29e.md]
issue: 'https://github.com/jfusco/project-memory/issues/224'
issues: ['https://github.com/jfusco/project-memory/issues/224']
---

# Send one selected example to the requesting chat

The [Desktop demonstration](../topics/lessons.md#direct-handoff-demonstration) tests the return path separately from the question of who may see private data. The user can compare the number in the chat and local picker and select one example. The existing manual handoff and save flows retain their original behavior.

The [tests](../../tests/unit/agents/codex/resume-demo.test.ts) complete simultaneous choices in reverse order, check that each pipe receives only its selected example and withhold the result on cancellation or expiry. The trial exercises synthetic context only. It confers no private access.
