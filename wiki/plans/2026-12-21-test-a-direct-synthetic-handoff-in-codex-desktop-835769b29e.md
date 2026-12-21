---
status: "implemented"
executed: true
evidence: ["server/agents/codex/resume-demo.ts", "scripts/mac/direct-demo.mjs", "skills/project-memory-demo/SKILL.md", "tests/unit/agents/codex/resume-demo.test.ts"]
source_tool: "codex"
source: "interactive/direct-handoff-demo.md"
topics: ["lessons"]
digest: "835769b29ef4c98922f84c26262113ebb756080db5fa051e2409a184eae5c1a8"
---

# Test a direct synthetic handoff in Codex Desktop

Use an explicit demonstration skill and the existing local Mac task picker. Return a single selected example through the MCP request without copying text. Keep both choices fixed and avoid opening any store.

- Match the request and picker with a short visual number. Treat chat and turn labels only as consistency checks.
- Refuse conflicting, cancelled, expired and repeated requests. Keep manual review, private learning and saving unchanged.
- Test competing requests on separate connections with identical request IDs. Verify what happens when one connection is shared. Exercise the native picker separately from offline tests.
- Remove temporary test registration and keep live observations outside the repository. Evaluate evidence separately before considering private use.
