---
status: "implemented"
executed: true
evidence: ["tests/unit/agents/normalize.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#144"
topics: ["private-memory"]
digest: "536529df5fb0f7d2dd45c8352ad177190f9ed94c813bf303f720347489a79b35"
---

# Separate hook event normalization

Extract client event normalization from the hook dispatcher. Preserve startup fallback, turn validation and delivery identity. Exercise these rules without launching clients.
