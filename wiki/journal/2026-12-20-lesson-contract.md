---
topics: [private-memory]
plans: [2026-12-20-validate-private-lesson-reports-19ca28dcdb.md]
issue: 'https://github.com/jfusco/project-memory/issues/121'
issues: ['https://github.com/jfusco/project-memory/issues/121']
---

# Validate private lesson reports

The [learning contract](../../docs/lessons.md) accepts one kind of observation. An agent can report a check without determining whether it supplies adequate evidence. The [validator](../../server/lessons/validate.ts) rejects unsupported input and returns only fixed statuses for service receipts. Only this module may import the Ajv validator. The contract is internal and does not enable any client.
