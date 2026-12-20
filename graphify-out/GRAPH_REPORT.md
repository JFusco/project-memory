# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 87 files · ~17,264 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 343 nodes · 1223 edges · 9 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fca4cf59`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- access.ts
- ref_node_fs
- agents/manual.ts
- cli.ts
- Store
- agents/connection.ts
- terminal.ts
- identity

## God Nodes (most connected - your core abstractions)
1. `identity()` - 37 edges
2. `Store` - 32 edges
3. `policy()` - 29 edges
4. `run()` - 23 edges
5. `access()` - 23 edges
6. `request()` - 22 edges
7. `digest()` - 19 edges
8. `connect()` - 17 edges
9. `clean()` - 17 edges
10. `fields()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (9 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 2 - "access.ts"
Cohesion: 0.29
Nodes (11): localDay(), expire(), access(), catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), ensureSkipCounts() (+3 more)

### Community 3 - "ref_node_fs"
Cohesion: 0.13
Nodes (18): verify(), visit(), fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections() (+10 more)

### Community 4 - "agents/manual.ts"
Cohesion: 0.21
Nodes (8): desktopSignal(), signal, respond(), chatTools, discoveryTools, manualTools, string, tools

### Community 6 - "cli.ts"
Cohesion: 0.10
Nodes (53): args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminalBaseline(), manual() (+45 more)

### Community 7 - "Store"
Cohesion: 0.09
Nodes (31): claude, codex, cursor, desktop, grok, clients, hook(), validWorkspace() (+23 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.09
Nodes (50): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+42 more)

### Community 9 - "terminal.ts"
Cohesion: 0.11
Nodes (16): all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync } (+8 more)

### Community 10 - "identity"
Cohesion: 0.22
Nodes (21): approve(), clear(), ownerGone(), evidence(), note(), Note, Section, section() (+13 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `agents/connection.ts`, `terminal.ts`, `cli.ts`, `Store`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `ref_node_fs`, `cli.ts`, `Store`, `agents/connection.ts`, `terminal.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `ref_node_fs` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `access.ts`, `Store`, `agents/connection.ts`, `terminal.ts`, `identity`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10292484265087005 - nodes in this community are weakly interconnected._