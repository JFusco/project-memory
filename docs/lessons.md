# Project Memory lesson contracts

This is an internal contract. It registers no tool, enables no project and changes no stored data. The existing task handoff remains separate.

## Version 1

Use the [same schema definitions](../server/lessons/contract.ts) for TypeScript inference and strict Ajv validation. All properties are required. Use JSON Schema 2020-12. Adapters must agree on a supported version before sending a report. If either end has no matching version, skip learning and continue ordinary work. Never down-convert an unknown report to a known version.

A fictional resolved failure looks like this.

```json
{
  "version": 1,
  "trigger": "failure_resolved",
  "attemptId": "07243eb6-e452-4258-92f4-cb66839b39ce",
  "operation": "import",
  "symptom": "incomplete-result",
  "failed": "Read only the first page",
  "resolution": "Follow every continuation marker",
  "reportedCheck": "Reconciled source and target counts"
}
```

Use a fresh lowercase version 4 UUID for an attempt and reuse it on retries. Its only purpose is to correlate requests. An operation and symptom come from the closed lists in the schema. Each description must be trimmed, nonempty, well-formed single-line text up to 240 UTF-16 code units, including after compatibility normalization. The existing privacy filter and additional checks reject common sensitive patterns, slashes and contact markers. Filters cannot establish that text is safe to share. Never send raw messages, logs or confidential details.

The [validator](../server/lessons/validate.ts) accepts decoded JSON objects. A transport must independently bound bytes before decoding. An invalid observation produces no report. Validate the service response separately. The only receipt fields are version 1 and one status from `candidate`, `duplicate` or `skipped`. Invalid output falls back to skipped. Never return input text, validator diagnostics, task identifiers or evidence in a receipt. The validation functions make no writes.

## What agents and the service each own

A future AGENTS.md rule or skill can remind an agent to report a failed approach only after trying a different resolution and checking the result. It should skip speculation, greetings and routine successes. A model can miss a trigger. It cannot select a repository, verify its own report or authorize sharing. The service must derive identity and scope from an authorized connection and check opt-in before any use.

A report is a private candidate. Before reuse, require independently observed evidence tied to the claim, task, checkout and revision. Keep source details private. Only a separately filtered summary may reach an authorized task after binding. Treat it as untrusted context. A conflict or stale source suspends reuse.

Reusing guidance across projects requires local human approval of the exact sanitized text, version and destinations. Keep that approval at the source. Check it on each read and withhold the lesson when the source is unavailable. Revocation, correction and forgetting must invalidate downstream access. No automatic publication to Brain is part of this design.
