---
status: "implemented"
executed: true
evidence: ["tests/unit/store/compatibility.test.ts", "tests/unit/store/recovery.test.ts"]
source_tool: "codex"
source: "Project Memory first-message plan, storage increment"
topics: ["private-memory"]
digest: "c0081d764882c2ca4da0de312ad48f7affedaa197fa6b097bd92c6b9beb6c74f"
---

# Protect existing stores before handoff changes

Measure the manual paths on main using disposable projects. Keep scoped previews and explicit checkpoints. Require a separate design for connection ownership and versioned selection.

Guard the common SQLite entry point before setup or expiry. Initialize only the exclusively created file. Recognize the shipped version 1 layouts and reject ambiguous stores without migration. Test incompatible markers, competing creators, recovery and the ordinary allowed paths.

This increment covers the initial measurement and storage protection only. Connection ownership, selection, autosave and client proofs remain separate.
