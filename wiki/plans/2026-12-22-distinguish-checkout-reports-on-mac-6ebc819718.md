---
status: "implemented"
executed: true
evidence: ["tests/unit/viewer/mac-lessons.test.ts"]
source_tool: "codex"
source: "issue-307"
topics: ["architecture"]
digest: "6ebc8197181d92b6cd15fc9d53935f7582eb85a9ad7a9afdcf115d0afbbcbd15"
---

# Distinguish checkout reports on Mac

1. Name the Mac destination Private reports. Show the selected folder name and a short prefix of the current worktree identity with the saved source and 30-day window.
2. Group safe reports on this checkout by operation and symptom before applying card filters. Exclude withheld reports and explain the limits of a shared category.
3. Keep evidence, commit freshness and approval counts independent. Preserve unavailable, learning-off and empty states and clear stale selections.
4. Test the native boundary, sibling checkout identity, filtered and withheld cases and the read-only navigation using disposable data.
