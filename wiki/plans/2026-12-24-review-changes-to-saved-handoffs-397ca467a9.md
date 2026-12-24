---
status: "implemented"
executed: true
evidence: ["tests/unit/agents/ask/review.test.ts", "tests/unit/agents/codex/save-request.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#394"
topics: ["ask-me", "architecture"]
digest: "397ca467a92360f2c66786a62af912e28ce0a4a4c74121697ef58cde500139b3"
---

# Review changes to saved handoffs

1. Reproduce an omitted decision in Ask while keeping the next step unchanged.
2. Compare filtered actions in the existing formatter for Ask and Codex Desktop. Name omitted fields, show both steps on change and let removal take precedence. Keep creation distinct.
3. Preserve private review, cancellation and stale submission checks. Exercise a narrower decision with its reason and confirm the exact approved handoff on a fresh read.
4. Update the save instructions and verify both callers with disposable data.
