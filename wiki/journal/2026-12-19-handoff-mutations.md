---
topics: [private-memory]
plans: [2026-12-19-keep-selection-versions-consistent-on-record-changes-e0e2a1f0f7.md]
issue: 'https://github.com/jfusco/project-memory/issues/56'
issues: ['https://github.com/jfusco/project-memory/issues/56']
---

# Invalidate old versions when a selected record changes

Correction, claim and forgetting run through the same operations for the viewer and manual commands. Updating the selection in those operations keeps the reference and version consistent with the underlying record, even when a transaction cannot commit.

A correction follows the rotated identifier. Claim and forget leave the selection empty at the new version. Reopening a store cannot restore a stale writer's authority or select an older history record.

[Mutation tests](../../tests/unit/handoffs/mutations.test.ts) cover both entry paths and noncurrent records. [Transaction tests](../../tests/unit/handoffs/settlement.test.ts) cover simultaneous claims, failed commits and reconciliation after a lost reply.
