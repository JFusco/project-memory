---
topics: [architecture]
plans: [2026-12-24-let-desktop-discover-the-draft-tool-before-validation-acb480d828.md]
issue: 'https://github.com/jfusco/project-memory/issues/368'
issues: ['https://github.com/jfusco/project-memory/issues/368']
---

# Desktop tool discovery

The helper and its stream worker used to prepare lesson validators while loading modules. On the first Desktop draft call, validator compilation in both the stream worker and the host counts toward the existing 2.5-second admission budget, which starts when the worker receives the request frame. The implementation checks did not measure startup savings or first-call cost in isolation. The [discovery test](../../tests/unit/mcp/desktop-discovery.test.ts) checks listing, a missing dependency, an invalid request and a valid request. The [package check](../../scripts/mac/build-dashboard.sh) exercises the same compiler in the shipped engine.

The [Desktop admission checks](../topics/architecture.md#stage-a-desktop-draft) still run before storage. Model choice and live delivery require separate evidence.
