---
status: "implemented"
executed: true
evidence: ["The synthetic WebKit test exercised both sources, compact and large layouts, lock contention, project changes and selection clearing."]
source_tool: "codex"
source: "JFusco/project-memory#248"
topics: ["architecture"]
digest: "4bcec1e45765c3e37a87670e022a78ee60852268e22e7e9de8efd884de6fe4ff"
---

# Restore the Project Memory Mac window

Part two of three. Use the read-only engine shipped in #245.

1. Transfer the tested Lab layout, WebKit window, appearance and motion without its simulated data, runtime or setup actions. Add Saved tasks and light mode.
2. Keep folder choices in native memory and show access from saved tasks and last activity from activity separately. Never interpret past events as a live connection.
3. Read through a restricted, cancellable local process. Clear details on source and project changes. Require a fresh selection after refresh.
4. Package the signed Mac app with Node and frozen production dependencies and check the original layouts with synthetic projects. Installation and the full Activity screen follow separately.
