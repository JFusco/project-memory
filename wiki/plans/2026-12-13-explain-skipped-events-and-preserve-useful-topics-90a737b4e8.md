---
status: "implemented"
executed: true
evidence: ["tests/unit/capture/reasons.test.ts"]
source_tool: "repository"
source: "Private executed plan; source retained locally"
topics: ["private-memory"]
digest: "90a737b4e820e7a9aeabe39b3c88237de9a1197d484c2d7891acca4480b4b7d3"
---

# Explain skipped events and preserve useful topics

Add per-session counters for fixed skip reasons. Preserve older totals and group by worktree and task. Test both filtering and isolation with synthetic inputs. Keep rejected text, unknown tools and arguments out of the store.
