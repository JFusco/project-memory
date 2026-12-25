---
status: "implemented"
executed: true
evidence: ["scripts/mac/dashboard/Native/GrokApplication.swift", "tests/mac/GrokPreviewCheck.swift"]
source_tool: "codex"
source: "issue-442"
topics: ["architecture"]
digest: "74172c5cc02f7ff727da3c8cb5b54ed9d75f37ee183b89f3febb1a498bd472c7"
---

# Keep the Grok preview responsive between requests

1. Reproduce the accepted decision and stalled main thread in a disposable helper with an idle sender.
2. Separate the serial blocking exchange from AppKit. Preserve one explicit confirmation per proposal, cancellation, identity and the time limits.
3. Verify that the native window disappears and the main thread responds after Send. Exercise Cancel on a fresh preview without restarting the helper.
