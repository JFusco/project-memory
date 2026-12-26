---
pr: 'https://github.com/jfusco/project-memory/pull/502'
issue: 'https://github.com/jfusco/project-memory/issues/497'
issues: ['https://github.com/jfusco/project-memory/issues/497']
topics: []
plans: []
draft: github-reconciliation
---

# PR #502: feat(viewer): remember approved lesson counts

## Why

- Auto-drafted from the merged pull request; add durable rationale when the PR does not carry it.

## What changed

- feat(viewer): remember approved lesson counts
- fix(viewer): reset count controls on tab changes
- refactor(viewer): simplify remembered lessons
- fix(viewer): space lesson availability labels

## Files

- `scripts/mac/dashboard/Native/Bridge.swift`
- `scripts/mac/dashboard/Native/LessonCountReader.swift`
- `scripts/mac/dashboard/Native/LessonPairs.swift`
- `scripts/mac/dashboard/Native/RememberedLessons.swift`
- `scripts/mac/dashboard/Web/inbox.js`
- `scripts/mac/dashboard/Web/index.html`
- `scripts/mac/dashboard/Web/lesson-directory.js`
- `scripts/mac/dashboard/Web/navigation.js`
- `scripts/mac/dashboard/Web/pages.js`
- `scripts/mac/dashboard/Web/remembered.js`
- `scripts/mac/dashboard/Web/segments.js`
- `scripts/mac/dashboard/Web/style.css`
- `scripts/mac/dashboard/Web/ui/lesson-directory.css`
- `scripts/mac/dashboard/Web/ui/lesson-overview.css`
- `scripts/mac/dashboard/Web/ui/remembered.css`
- `server/agents/lesson-command.ts`
- `server/agents/lesson-counts.ts`
- `server/agents/lesson-selection.ts`
- `server/lessons/inbox/totals.ts`
- `tests/mac/DriverIdentity.swift`
