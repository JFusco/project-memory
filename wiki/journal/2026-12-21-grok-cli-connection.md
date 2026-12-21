---
topics: [client-setup, architecture]
plans: [2026-12-21-test-a-grok-cli-connection-400129b1b5.md]
issue: 'https://github.com/jfusco/project-memory/issues/281'
issues: ['https://github.com/jfusco/project-memory/issues/281']
---

# Test a Grok CLI connection

The [Terminal check](../topics/client-setup.md#grok-cli) uses a fresh home. It found one restricted tool, disconnected and confirmed the registration was absent. A broken server could still be listed as enabled. The [Mac app](../topics/architecture.md#check-an-app) keeps this check separate from the Grok Build window.

An offline comparison found three gaps before recording. The [dispatcher](../../server/agents/hook.ts) expects `hook_event_name` and [normalization](../../server/agents/normalize.ts) expects `session_id`. The [documented Terminal fields](https://docs.grok.com/build/features/hooks) can use `hookEventName` and `sessionId`. An interactive run marker alone cannot rule out a desktop source. Tool and stop retries without identifiers can receive different delivery IDs. Renaming fields would not establish who submitted work or whether an event was already counted.

No recording hooks or real project grants were installed. The sample cannot offer private task selection or autosave.
