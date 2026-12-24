---
topics: [architecture]
plans: [2026-12-24-confirm-a-desktop-draft-in-the-mac-review-screen-6cf51d2121.md]
issue: 'https://github.com/jfusco/project-memory/issues/393'
issues: ['https://github.com/jfusco/project-memory/issues/393']
---

# Confirm a Desktop draft in the Mac review screen

A reviewer can check the source project and saved folder and unlock editing without changing the dashboard. “Save privately” remains a separate decision. The disabled action uses the shared theme colors.

The [confirmation checks](../../tests/unit/agents/desktop-confirm.test.ts) cover the originating destination, cancellation, explicit save and stale decisions. The [signed Mac scenarios](../../tests/mac/UnassignedConfirmationCheck.swift) exercise the native review with a disposable project. The [architecture map](../topics/architecture.md) describes the two decisions.

The final rule narrows the planned inspection step. Confirmation revalidates the original grant without starting database recovery. Only inspection with a user-selected pair can initiate recovery.
