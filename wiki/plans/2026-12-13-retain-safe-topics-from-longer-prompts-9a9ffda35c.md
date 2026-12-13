---
status: "implemented"
executed: true
evidence: ["tests/unit/capture/activity.test.ts"]
source_tool: "codex"
source: "Private executed plan; source retained locally"
topics: ["private-memory"]
digest: "9a9ffda35ce1c771cdb1225bf441e20ff21778636145f3ee527ded1a56b748b3"
---

# Retain safe topics from longer prompts

Check the whole prompt before extracting approved topics through 16,000 UTF-16 units. Keep context mentions distinct from approved decisions. Count saved prompts and skipped attempts by local date, policy version, reason and coarse length range. Preserve historical totals. Test boundaries, privacy, retries, scope and expiry.
