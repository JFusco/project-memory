---
topics: [architecture]
plans: [2026-12-21-keep-mac-review-windows-visible-6edc2a5cd1.md]
issue: 'https://github.com/jfusco/project-memory/issues/234'
issues: ['https://github.com/jfusco/project-memory/issues/234']
---

# Keep a pending Mac review visible

Switching to the chat to check a request could bury the next dialog. The [shared presenter](../../scripts/mac/Review.swift) now gives each review a floating window level and keeps it visible during deactivation. The user can return keyboard focus to the chat without dismissing the review.

The [focus check](../topics/architecture.md#check-window-focus-on-macos) uses synthetic content. On macOS the prior window fell behind a second application. Checkout, task selection, handoff preview and save confirmation all stayed above that application after the change while its text field held keyboard focus.
