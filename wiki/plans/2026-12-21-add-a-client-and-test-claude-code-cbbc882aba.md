---
status: "implemented"
executed: true
evidence: ["tests/mac/ClientCheck.swift, tests/unit/viewer/mac-claude.test.ts and an isolated Claude Code 2.1.353 connection with one restricted tool. No real project enrolled."]
source_tool: "codex"
source: "JFusco/project-memory#271"
topics: ["client-setup"]
digest: "cbbc882aba218f72b300dd84fe8ba7a308a0737cab217575b5b9ad907e221215"
---

# Add a client and test Claude Code

1. Show a searchable app chooser in Connections with and without a project. Label model services and unverified app support.
2. Provide one operator-run command for a disposable, local Claude Code connection. Verify the restricted tool list, cancellation and cleanup. Keep the display read-only.
3. Test all eight app choices, search and navigation. Check the signed package and the real client separately.
4. Evaluate recording first and private autosave second. Document missing evidence and leave either unavailable feature off.
