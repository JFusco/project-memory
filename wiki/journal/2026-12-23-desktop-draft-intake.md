---
topics: [architecture, lessons, client-setup]
plans: [2026-12-23-prepare-private-desktop-drafts-on-this-mac-078dbc608b.md]
issue: 'https://github.com/jfusco/project-memory/issues/344'
issues: ['https://github.com/jfusco/project-memory/issues/344']
---

# Prepare private Desktop drafts on this Mac

The [sender](../../server/agents/proposal-session.ts) requires a signed Desktop connection and a single approved checkout claim. The [disposable exchange](../../tests/unit/agents/desktop-drafts.test.ts) checks that only the private installation queue receives the suggestion. [Storage tests](../../tests/unit/store/desktop-queue.test.ts) cover replacement, interruption and SQLite recovery. [Clock tests](../../tests/unit/retention/desktop.test.ts) cover withdrawal during rollback and explicit reset. [Native controls](../../tests/mac/DesktopSettingsCheck.swift) keep Desktop approvals separate from CLI grants. This change leaves live registration and lesson decisions for later.
