---
status: "implemented"
executed: true
evidence: ["tests/unit/tooling/graphify-policy.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#364"
topics: ["maintenance-checks"]
digest: "ba4c095a67b4ccc59e0f2d2528deb7e7e54c21c821cbe1129eebce9d02a539b5"
---

# Keep Graphify publishing in GitHub

1. Retire local Graphify rebuild hooks while preserving Git validation and the graph merge driver.
2. Document isolated previews and checked publication of the six tracked map files.
3. Add a regression check for hook installation and retired setup instructions. Exercise both native and unrelated hook cases.
