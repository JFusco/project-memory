---
status: "implemented"
executed: true
evidence: ["tests/mac/CursorCheck.swift, tests/mac/CursorFixture.swift, tests/unit/viewer/mac-cursor.test.ts and a cancelled local test review"]
source_tool: "codex"
source: "JFusco/project-memory#286"
topics: ["client-setup"]
digest: "d2c16b63c44214673f8bf8de04a79c9ebc0474a5e7a90bef07243d34838aa4f1"
---

# Check the Cursor editor installation

Add a local check to the existing Add client screen. Limit it to the signed Cursor 3.35.11 editor and its launcher. Test missing files, wrong versions, duplicate checks and navigation while a reply is pending.

Use a disposable project to check the existing Mac review window. Stop before opening any personal editor or sharing data. Keep shared connections, recording and automatic saves off until a local chat can be identified independently.
