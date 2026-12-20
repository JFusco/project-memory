# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 84 files · ~16,475 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 327 nodes · 1176 edges · 10 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39003754`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- cli.ts
- access.ts
- ref_node_fs
- Pull request checks
- operate.ts
- capture/activity.ts
- agents/connection.ts
- ref_node_child_process
- request.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 37 edges
2. `Store` - 32 edges
3. `policy()` - 29 edges
4. `run()` - 23 edges
5. `access()` - 23 edges
6. `request()` - 22 edges
7. `clean()` - 17 edges
8. `fields()` - 17 edges
9. `digest()` - 17 edges
10. `Identity` - 17 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `check()` --indirect_call--> `verify()`  [INFERRED]
  server/agents/connection.ts → server/store/file.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "cli.ts"
Cohesion: 0.10
Nodes (39): claude, codex, args, autoSettings(), baselineConfig(), configuration(), file, settings() (+31 more)

### Community 3 - "access.ts"
Cohesion: 0.30
Nodes (13): key(), permission(), Recipient, setPermission(), access(), catalog(), checkCompatibility(), supportedLayouts() (+5 more)

### Community 4 - "ref_node_fs"
Cohesion: 0.11
Nodes (19): verify(), visit(), manual(), respond(), serve(), chatTools, discoveryTools, manualTools (+11 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "operate.ts"
Cohesion: 0.21
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+19 more)

### Community 7 - "capture/activity.ts"
Cohesion: 0.13
Nodes (19): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+11 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.15
Nodes (31): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+23 more)

### Community 9 - "ref_node_child_process"
Cohesion: 0.10
Nodes (14): all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync } (+6 more)

### Community 10 - "request.ts"
Cohesion: 0.19
Nodes (25): approve(), evidence(), note(), Note, Section, section(), sections, owner() (+17 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `cli.ts` to `agents/connection.ts`, `request.ts`, `access.ts`, `operate.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `cli.ts`, `ref_node_fs`, `operate.ts`, `capture/activity.ts`, `agents/connection.ts`, `request.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09545454545454546 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `agents/connection.ts`, `request.ts`, `access.ts`, `operate.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `ref_node_fs` be split into smaller, more focused modules?**
  _Cohesion score 0.1126984126984127 - nodes in this community are weakly interconnected._