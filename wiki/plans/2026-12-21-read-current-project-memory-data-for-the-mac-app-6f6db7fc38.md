---
status: "implemented"
executed: true
evidence: ["Synthetic checkout tests cover read-only storage, saved tasks, client evidence and activity."]
source_tool: "codex"
source: "JFusco/project-memory#243"
topics: ["architecture"]
digest: "6f6db7fc388eae8b7dbfd848039f19d57c6845a77fb9bf5de88f87dca0cf1111"
---

# Read current Project Memory data for the Mac app

Part one of three. Keep the installed window, the choice of what to combine on Connections, and the full activity screen for the next deliveries.

1. Add a bounded read-only dashboard action to the current CLI. Use an explicit checkout and source for each request. Compare checkout and revision across sources and bind details to their source. Use private input, closed errors and no listener.
2. Use SQLite read-only access with a short transaction, file checks, compatibility and policy checks. Do no maintenance or recovery. Identify unsupported sections on older stores. Filter expired activity on read and keep older checkpoints.
3. Return current titles from an isolated store and require a matching complete list and explicit selection before reading a handoff. Preserve existing approvals and never start or claim a session.
4. Project checkout-specific permissions and observed activity separately. Return no provider identifiers or connection secrets. Never infer live connectivity from a grant or event. Leave ambiguous Codex events grouped.
5. Reuse existing viewer operations for counts, worktrees, tasks, clients, recent capture outcomes, search, filtered record detail and reviewed project facts. Exclude live reservations from activity. Keep the paired viewer usable.
6. Exercise legacy stores, recovery, scope, stale choices, client evidence, expiry, paging, filters, offline Git and existing viewers with synthetic fixtures. Run the full suite and require independent implementation review before merge.
