---
topics: [architecture]
plans: [2026-12-25-version-the-installation-roster-without-changing-approvals-f163ad3485.md]
issue: 'https://github.com/jfusco/project-memory/issues/487'
issues: ['https://github.com/jfusco/project-memory/issues/487']
---

# Preserve approvals across installation format changes

A status check leaves the original roster alone. The next authorized publication writes version 1. The [migration test](../../tests/unit/projects/roster-migration.test.ts) checks existing approvals, changes to individual writers and independent measurement after restart. The [interruption test](../../tests/unit/store/roster-format.test.ts) checks a failed first publication and explicit reconciliation. The [backup rehearsal](../../tests/unit/store/rehearsal/roster-recovery.test.ts) checks both generations and rejects authority from copies.

The physical identity calculation moved from the roster module to [file checks](../../server/store/file.ts). The roster can now validate the registration format before handing the body to a caller without a circular dependency. No new permission is available.
