---
status: "implemented"
executed: true
evidence: ["scripts/mac/dashboard/check-codex.mjs", "tests/unit/viewer/mac-codex.test.ts"]
source_tool: "codex"
source: "issue-440"
topics: ["architecture"]
digest: "81e030f15771b2db4c7ed55f84a939e0014433c5a4523d63ff7c81aa8eee4baf"
---

# Check both qualified Codex CLI releases

1. Reproduce the version rejection in an offline sample with the signed npm executable.
2. Accept both tested release strings, update the Mac instructions and keep signature and isolation checks unchanged.
3. Exercise successful discovery and disconnection, plus denial of nearby builds and malformed output.
