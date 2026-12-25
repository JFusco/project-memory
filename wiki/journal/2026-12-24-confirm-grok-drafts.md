---
topics: [architecture, lessons]
plans: [2026-12-24-confirm-a-grok-cli-suggestion-on-this-mac-6364d03f56.md]
issue: 'https://github.com/jfusco/project-memory/issues/423'
issues: ['https://github.com/jfusco/project-memory/issues/423']
---

# Confirm a proposed Grok draft on this Mac

The interactive client can start its tool through a shell and a bundled Node runtime. A signature on that runtime does not establish which script sent the text. The new route checks the interactive client, then asks the person at the Mac to confirm one displayed draft and its destination. It gives the helper no standing permission to write or recall lessons.

[Native checks](../../tests/mac/ProposalConfirmationCheck.swift) cover the separate control exchange. [Session tests](../../tests/unit/agents/grok-confirmation.test.ts) check the approved copy and refusals. Live acceptance requires a new pending entry in the intended checkout. A successful tool response alone leaves delivery unknown.
