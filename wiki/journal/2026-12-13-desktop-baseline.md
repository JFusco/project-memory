---
issue: 'https://github.com/jfusco/project-memory/issues/29'
issues: ['https://github.com/jfusco/project-memory/issues/29']
topics: [private-memory]
plans: [2026-12-13-preserve-desktop-baseline-delivery-at-startup-37f3f1606a.md]
---
# Supply desktop notes before the first turn exists

Cursor and the local Grok Build Agents Window can send an empty generation ID with a valid conversation ID at session start. Prompt capture still worked because later turns supplied a generation ID. The [adapter](../../server/agents/hook.ts) now treats that empty startup field as absent and still checks any fallback turn identifier.

The [connection tests](../../tests/unit/baseline/connection.test.ts) cover startup, exclusion of malformed prompts and duplicate delivery. A prefilled editor tab can miss the startup event entirely. Verify a new chat with an approved reference absent from the prompt. A capture count alone cannot prove recall.
