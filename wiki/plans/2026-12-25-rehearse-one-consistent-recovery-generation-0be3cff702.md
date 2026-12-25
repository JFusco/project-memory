---
status: "implemented"
executed: true
evidence: ["tests/unit/store/rehearsal/generation.test.ts", "tests/unit/store/rehearsal/interruptions.test.ts", "tests/unit/store/rehearsal/layouts.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#463"
topics: ["architecture"]
digest: "0be3cff70209b73dc11d2f4b28ea9a495eeb323ecd0c7979d46f707ec98a6154"
---

# Rehearse one consistent recovery generation

Work only in synthetic store tests. Stop the fixture writers, reserve the installation, project databases and Desktop queue, and await SQLite backups into a fresh location. Publish the manifest last. Reject competing writers, failed copies, stale sources, mixed generations and incompatible layouts before use.

Restore to fresh working directories while retaining an untouched generation. Compare task and lesson data, pending work, proof and approval records before testing expiry. Check that historical grants at new physical locations remain unusable. Exercise safe reconciliation separately, including later saves and revocations.

Enumerate the current project layouts and draft variants with the real compatibility reader. Add no format, production restore path or permission. Document the rehearsal and its limits before later storage changes.
