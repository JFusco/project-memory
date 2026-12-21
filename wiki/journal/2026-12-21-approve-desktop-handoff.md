---
topics: [architecture]
plans: [2026-12-21-approve-one-saved-handoff-in-codex-desktop-a3d021e3cf.md]
issue: 'https://github.com/jfusco/project-memory/issues/229'
issues: ['https://github.com/jfusco/project-memory/issues/229']
---

# Review one saved handoff before sending it to Desktop

The [manual Desktop path](../topics/architecture.md#review-one-saved-handoff-in-codex-desktop) uses the same title selection as the local IDE review. The person at the Mac approves both opening the checkout and sending the selected text. The fixed examples and the separate clipboard flow remain available.

The [saved-task tests](../../tests/unit/agents/codex/resume-saved.test.ts) exercise disposable stores, independent pipes, cancelled reviews and a newer save while an approved response waits to be written. These checks do not establish ongoing chat identity or enable private lesson access.

The review shows the local saved time and time zone. The [Mac build](../../scripts/mac/build-review.sh) renders the [Memory M](../../scripts/mac/ReviewIcon.svg) at standard and Retina sizes for the app bundle, Dock and review window. Its lavender diamond, mint circle and blue square match the viewer's worktree, task and agent markers. Generated icons stay in the local build.
