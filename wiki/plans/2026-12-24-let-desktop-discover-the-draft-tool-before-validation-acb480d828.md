---
status: "implemented"
executed: true
evidence: ["tests/unit/mcp/desktop-discovery.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#368"
topics: ["architecture"]
digest: "acb480d828d6fef78bfc8d0eef2e4ce1e5d6d3cd3d534bb9a46885e37bf68ea5"
---

# Let Desktop discover the draft tool before validation

1. In fresh isolated processes measure how much of startup belongs to lesson validation. Keep sender checks, enrollment and the existing deadline intact.
2. Prepare the existing strict validators only when needed. Keep the contract stable if a consumer changes an advertised schema. Reuse the frozen fallback receipt without invoking validation during module import.
3. Test discovery without submission, then invalid and valid draft calls. Retain strict checks for the other lesson types. Compare first-call cost with the startup improvement.
4. Verify signed packaging separately. A tool listing cannot prove that a model saw or invoked the tool.
