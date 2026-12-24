---
topics: [ask-me, architecture]
plans: [2026-12-24-review-changes-to-saved-handoffs-397ca467a9.md]
issue: 'https://github.com/jfusco/project-memory/issues/394'
issues: ['https://github.com/jfusco/project-memory/issues/394']
---
# Show what a reviewed handoff will replace

[Issue 394](https://github.com/JFusco/project-memory/issues/394) covers an omitted decision that Ask presented as an ordinary save. The shared formatter now names removals and compares the previous and proposed next steps after filtering. The same local approval still governs the whole proposal.

The [Ask tests](../../tests/unit/agents/ask/review.test.ts) cover cancellation and competing creation. The [Desktop tests](../../tests/unit/agents/codex/save-request.test.ts) check that a narrower scope and its reason replace the old instructions only after approval.
