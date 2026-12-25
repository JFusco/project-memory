---
topics: [architecture, client-setup]
plans: [2026-12-25-check-both-qualified-codex-cli-releases-81e030f157.md]
issue: 'https://github.com/jfusco/project-memory/issues/440'
issues: ['https://github.com/jfusco/project-memory/issues/440']
---

# Recognize the current signed npm CLI in the temporary check

The [sample](../../scripts/mac/dashboard/check-codex.mjs) stopped at the version check on 0.180.0. That release now discovers the restricted tool and confirms its removal offline. The [tests](../../tests/unit/viewer/mac-codex.test.ts) retain 0.177.3 coverage and reject unqualified versions before discovery. The sample grants no lesson permissions.
