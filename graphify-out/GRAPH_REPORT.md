# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 343 nodes · 1223 edges · 9 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fc5e0a2f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- agents/connection.ts
- Store
- publish-refresh.cjs
- ref_node_fs
- identity
- terminal.ts
- access.ts
- agents/manual.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 37 edges
2. `Store` - 32 edges
3. `policy()` - 29 edges
4. `run()` - 23 edges
5. `access()` - 23 edges
6. `request()` - 22 edges
7. `digest()` - 19 edges
8. `Identity` - 17 edges
9. `fields()` - 17 edges
10. `connect()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `Chat` --calls--> `digest()`  [EXTRACTED]
  server/sessions/connection.ts → server/projects/identity.ts
- `terminalBaseline()` --calls--> `identity()`  [EXTRACTED]
  server/agents/grok/terminal.ts → server/projects/identity.ts
- `terminalBaseline()` --calls--> `access()`  [EXTRACTED]
  server/agents/grok/terminal.ts → server/store/access.ts

## Import Cycles
- None detected.

## Communities (9 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (53): args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminalBaseline(), manual() (+45 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.09
Nodes (50): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+42 more)

### Community 2 - "Store"
Cohesion: 0.09
Nodes (31): claude, codex, cursor, desktop, grok, clients, hook(), validWorkspace() (+23 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "ref_node_fs"
Cohesion: 0.13
Nodes (18): verify(), visit(), fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections() (+10 more)

### Community 5 - "identity"
Cohesion: 0.22
Nodes (21): approve(), clear(), ownerGone(), evidence(), note(), Note, Section, section() (+13 more)

### Community 6 - "terminal.ts"
Cohesion: 0.11
Nodes (16): all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync } (+8 more)

### Community 7 - "access.ts"
Cohesion: 0.29
Nodes (11): localDay(), expire(), access(), catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), ensureSkipCounts() (+3 more)

### Community 8 - "agents/manual.ts"
Cohesion: 0.21
Nodes (8): desktopSignal(), signal, respond(), chatTools, discoveryTools, manualTools, string, tools

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `Map refresh and publication`, `agents/connection.ts`, `Store`, `terminal.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.10292484265087005 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `Map refresh and publication`, `agents/connection.ts`, `Store`, `ref_node_fs`, `terminal.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09254362771020624 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `Map refresh and publication` to `agents/connection.ts`, `Store`, `identity`, `terminal.ts`, `access.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Store` be split into smaller, more focused modules?**
  _Cohesion score 0.0851063829787234 - nodes in this community are weakly interconnected._