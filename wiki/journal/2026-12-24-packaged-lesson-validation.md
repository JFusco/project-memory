---
topics: [architecture]
plans: [2026-12-24-prepare-private-lesson-checks-before-signing-the-mac-app-d4a5400e14.md]
issue: 'https://github.com/jfusco/project-memory/issues/380'
issues: ['https://github.com/jfusco/project-memory/issues/380']
---

# Keep cold compilation outside Desktop submissions

The Desktop worker and host each loaded the same validator and compiled all five contracts on the first submission. Both costs fell inside one 2.5-second window. Preparing only one schema at a time still pays most of the startup cost. Starting synchronous compilation just after listing the tool could delay the next request or its cancellation.

The [Mac build](../../scripts/mac/build-dashboard.sh) now prepares the five validators before signing. The [source compiler](../../server/lessons/compile.ts) still loads on demand. The [packaging test](../../tests/unit/lessons/packaged.test.ts) checks equivalent behavior and missing dependencies. The [expiry test](../../tests/unit/lessons/desktop/deadline.test.ts) checks rollback and a fresh submission. These checks preserve the [admission boundary](../topics/architecture.md#stage-a-desktop-draft). A neutral tool reply alone cannot establish delivery.
