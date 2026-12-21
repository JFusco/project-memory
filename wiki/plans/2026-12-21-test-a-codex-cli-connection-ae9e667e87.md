---
status: "implemented"
executed: true
evidence: ["tests/mac/ClientCheck.swift, isolated Codex CLI 0.177.3 discovery, restart and Claude Code 2.1.353 regression test."]
source_tool: "codex"
source: "JFusco/project-memory#276"
topics: ["client-setup"]
digest: "ae9e667e87d9260b81d369ebc1cd8d26981e3e81868104fbd7f1cf682c8c1007"
---

# Test a Codex CLI connection

1. Share the restricted sample checkout and cleanup with the Claude Code test. Keep client configuration, launch and discovery separate. Leave Desktop and real settings untouched.
2. Verify the native npm installation of Codex CLI 0.177.3. Run the local app server offline. Require a complete listing with one restricted tool and no resources, then restart without the entry and verify its absence.
3. Compare separate, overlapping and inherited hook settings in temporary folders. Keep recording off where the command origin and worker are ambiguous. No task enrollment means no autosave.
4. Verify sample removal, cancellation and refusal cases. Test both Terminal clients and the Mac window with disposable data. Check the installed build and independently review the submitted change before merge.
