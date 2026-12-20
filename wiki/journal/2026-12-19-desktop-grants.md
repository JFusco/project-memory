---
topics: [private-memory]
plans: [2026-12-19-separate-codex-desktop-and-cli-approvals-f393abb42f.md]
issue: 'https://github.com/jfusco/project-memory/issues/91'
issues: ['https://github.com/jfusco/project-memory/issues/91']
---

# Separate Codex Desktop and CLI approvals

Automatic grants now distinguish the two clients even for the same provider. Both reserve a Codex thread in the same namespace, so another client cannot claim a live thread or reopen a used chat. Existing CLI approvals have no effect on Desktop.

Synthetic transport and session tests cover both directions. A verified launcher is still required. No installation or opt-in is part of this change.
