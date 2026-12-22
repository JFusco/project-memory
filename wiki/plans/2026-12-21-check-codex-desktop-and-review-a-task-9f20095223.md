---
status: "implemented"
executed: true
evidence: ["tests/mac/CodexDesktopFixture.swift, tests/mac/CursorCheck.swift, tests/unit/viewer/mac-installation-cards.test.ts and a cancelled synthetic example"]
source_tool: "codex"
source: "JFusco/project-memory#291"
topics: ["client-setup"]
digest: "9f20095223f9a5218f54df2405b1526ce0d9ceeb121496f28476df296635fcd2"
---

# Check Codex Desktop and review a task

Add Desktop to the local installation checks, verifying the tested app and its bundled executable separately from Codex CLI. Preserve the editor and Grok Build checks. Test the real signed package, an unsupported build, missing files and an ad hoc lookalike.

Show the two approved task actions, their local confirmation steps, cancellation, recovery and the separate fixed-example demo. Check the demo in a disposable environment. Leave real settings, project access, recording and autosave unchanged.
