---
status: "implemented"
executed: true
evidence: ["server/agents/desktop-review.ts", "scripts/mac/dashboard/Native/UnassignedDestination.swift", "tests/unit/agents/desktop-confirm.test.ts"]
source_tool: "repository"
source: "/private/tmp/pm-destination.KsKn43m0/delivery-plan.md"
topics: ["architecture"]
digest: "6cf51d212112cb726154f4106f002bf69917d6fc2bf7d025d6a8dc62d64b0a2f"
---

# Confirm a Desktop draft in the Mac review screen

Keep the source project and saved folder visible in the native panel. Use the existing muted text, field and divider colors for disabled primary buttons. Label the final action “Save privately”. Confirming unlocks editing only. Keep Cancel as the default, leave the dashboard selection unchanged and preserve the review deadline.

Offer confirmation only for exact origin paths with no selection, a safe checkout without a saved folder or a different checkout, including a linked checkout. Block moved or unsafe selections, interrupted saves, and a conflict for the same checkout. Pass a pinned revision on open. Keep list and recovery inspections independent of that revision.

Accept a single confirm action without a path. The worker uses the original grant, validates it through the existing inspection path and issues a fresh challenge. Check physical folders and unchanged draft words before editing. Keep corrections, explicit save and recovery under their existing gates.

Exercise refusal and success, interrupted review, keyboard focus, light and dark appearances, cancellation and edited private save in disposable projects. Confirm the native exchange has no web payload. Roll back by rebuilding the previous application. No migration is needed.
