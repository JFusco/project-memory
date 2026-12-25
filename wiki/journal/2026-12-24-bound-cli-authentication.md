---
topics: [architecture]
plans: [2026-12-24-keep-cli-proposals-available-during-identity-checks-dae45964ad.md]
issue: 'https://github.com/jfusco/project-memory/issues/427'
issues: ['https://github.com/jfusco/project-memory/issues/427']
---

# Allow time for CLI identity checks before a write

A slow identity check could close a proposal connection before the client discovered its tool. The [session](../../server/agents/proposal-session.ts) now bounds the initial CLI wait and a direct Codex sender check separately from the short write reservation.

The [signed relay exercise](../../tests/mac/codex-proposal.mjs) waits through a slow join, lists the tool and checks that one submission leaves one pending draft. The [deadline tests](../../tests/unit/agents/proposal-authentication.test.ts) reject late replies and cover a direct Claude submission. Real foreground delivery still requires a separate check with the installed app.
