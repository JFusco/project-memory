---
status: "implemented"
executed: true
evidence: ["scripts/graphify/publish-refresh.cjs"]
source_tool: "codex"
source: "graphify-merge.md"
topics: ["wiki-navigation"]
digest: "b1d9be2095485d7ff16fa8e14d9398da2ed0e0735713d56f1de559f0776f320e"
---

# Verify a Graphify merge after a failed response

A push to main during publication caused GitHub to reject a checked map merge in PR #202.

Read the same map PR after a failed merge. Accept a confirmed merge and defer an explicit rejection on a changed base to the next main refresh. Keep other errors visible.
