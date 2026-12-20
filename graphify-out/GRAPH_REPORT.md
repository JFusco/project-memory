# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 87 files · ~17,199 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 342 nodes · 1216 edges · 10 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1ce0b035`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- cli.ts
- access.ts
- validate_pr_body.cjs
- agents/manual.ts
- operate.ts
- observe.ts
- agents/connection.ts
- ref_node_fs
- request.ts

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
- `approve()` --indirect_call--> `note()`  [INFERRED]
  server/baseline/approve.ts → server/baseline/note.ts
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
Cohesion: 0.11
Nodes (38): claude, codex, args, autoSettings(), baselineConfig(), configuration(), file, settings() (+30 more)

### Community 2 - "access.ts"
Cohesion: 0.30
Nodes (12): clearGrants(), key(), Recipient, setPermission(), catalog(), checkCompatibility(), supportedLayouts(), hasDiscoveryLayout() (+4 more)

### Community 3 - "validate_pr_body.cjs"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 4 - "agents/manual.ts"
Cohesion: 0.18
Nodes (11): desktopSignal(), signal, manual(), respond(), serve(), chatTools, discoveryTools, manualTools (+3 more)

### Community 6 - "operate.ts"
Cohesion: 0.21
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+19 more)

### Community 7 - "observe.ts"
Cohesion: 0.13
Nodes (21): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+13 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.11
Nodes (42): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+34 more)

### Community 9 - "ref_node_fs"
Cohesion: 0.08
Nodes (23): verify(), visit(), all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies (+15 more)

### Community 10 - "request.ts"
Cohesion: 0.17
Nodes (25): evidence(), note(), Note, Section, section(), sections, owner(), readBaseline() (+17 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `cli.ts` to `agents/connection.ts`, `request.ts`, `access.ts`, `operate.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `access.ts`, `operate.ts`, `observe.ts`, `agents/connection.ts`, `ref_node_fs`, `request.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10584415584415584 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `access.ts`, `operate.ts`, `observe.ts`, `agents/connection.ts`, `request.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `observe.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13118279569892474 - nodes in this community are weakly interconnected._