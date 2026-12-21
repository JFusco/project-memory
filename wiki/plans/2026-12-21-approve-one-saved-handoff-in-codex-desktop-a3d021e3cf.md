---
status: "implemented"
executed: true
evidence: ["server/agents/codex/resume-saved.ts", "tests/unit/agents/codex/resume-saved.test.ts"]
source_tool: "codex"
source: "interactive/approve-desktop.md"
topics: ["architecture"]
digest: "a3d021e3cfba38e8817a73d0ff9266ca259e04be05f2f0ed3cb89aa643b4f475"
---

# Approve one saved handoff in Codex Desktop

Use the same request number, cancellable Mac picker and MCP return path as the fixed example. Keep the demonstration store-free. Add an explicit opt-in skill for a previously enabled, isolated checkout. Require a local Desktop launch check, permission to show titles and confirmation of the exact handoff. Revalidate when writing and retire the manual review without saving. Never bind the chat or retain approval.

Test the enabled and denied paths with synthetic saved tasks, including a second chat and a slow reply. Preserve existing clipboard review and save behavior. Document the boundary and cleanup.
