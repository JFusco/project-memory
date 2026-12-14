---
status: "implemented"
executed: true
evidence: ["server/viewer/explorer.ts", "tests/unit/baseline/review.test.ts"]
source_tool: "codex"
source: "https://github.com/JFusco/project-memory/issues/36"
topics: ["private-memory"]
digest: "07863edca35255f05ebcf47c0242957ee41d0b7824c4b8747e8f59e465391c2d"
---

# Provide private project activity and baseline review

1. Page task connections and project records for the paired viewer. Keep graph totals independent of pagination.
2. Show evidence for an explicitly selected stale section. Bind the decision to the note and committed revision.
3. Verify cross-worktree isolation, retention, review failure and agent visibility on synthetic fixtures.
