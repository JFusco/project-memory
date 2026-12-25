---
status: "implemented"
executed: true
evidence: ["scripts/mac/dashboard/Native/GrokConfirmation.swift", "tests/unit/agents/grok-confirmation.test.ts"]
source_tool: "codex"
source: "issue-423"
topics: ["lessons", "architecture"]
digest: "6364d03f56ce8dfdf09dd99662492e8320b0512e13b79bc258113a03de5bf0ae"
---

# Confirm a Grok CLI suggestion on this Mac

1. Require an interactive foreground Grok client and an already approved project and build. Treat the bundled runtime as unverified. Keep authenticated direct callers separate.
2. Show a single normalized proposal and its destination in a native preview, outside any write reservation. Accept only an explicit local decision for that exact copy. Stop on cancellation, expiry, changed permissions or a changed checkout.
3. Keep the resulting entry unverified in For review. Prevent new automatic inventory hints for a group containing an unverified source.
4. Check the client boundary, confirmation protocol, refusal and later review using isolated fixtures. Verify actual client delivery separately from the release checks.
