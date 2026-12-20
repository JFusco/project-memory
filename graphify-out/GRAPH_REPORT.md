# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 76 files · ~14,464 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 295 nodes · 1015 edges · 11 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9c8b24f0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- ref_node_fs
- request.ts
- access.ts
- cli.ts
- Pull request checks
- operate.ts
- observe.ts
- agents/connection.ts
- ref_node_child_process
- identity

## God Nodes (most connected - your core abstractions)
1. `identity()` - 31 edges
2. `policy()` - 27 edges
3. `Store` - 26 edges
4. `run()` - 24 edges
5. `request()` - 22 edges
6. `access()` - 20 edges
7. `fields()` - 17 edges
8. `digest()` - 17 edges
9. `clean()` - 15 edges
10. `Identity` - 14 edges

## Surprising Connections (you probably didn't know these)
- `check()` --indirect_call--> `verify()`  [INFERRED]
  server/agents/connection.ts → server/store/file.ts
- `run()` --indirect_call--> `key()`  [INFERRED]
  server/cli.ts → server/sessions/connection.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (11 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "ref_node_fs"
Cohesion: 0.12
Nodes (17): verify(), visit(), manual(), respond(), serve(), manualTools, string, tools (+9 more)

### Community 2 - "request.ts"
Cohesion: 0.26
Nodes (12): refresh(), reasons, clean(), fields(), hasCredentialAssignment(), slug(), projectRecords(), explorer() (+4 more)

### Community 3 - "access.ts"
Cohesion: 0.31
Nodes (10): localDay(), expire(), access(), catalog(), checkCompatibility(), supportedLayouts(), ensureSkipCounts(), initialize() (+2 more)

### Community 4 - "cli.ts"
Cohesion: 0.16
Nodes (22): args, autoSettings(), baselineConfig(), configuration(), file, settings(), launcher(), terminal() (+14 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "operate.ts"
Cohesion: 0.22
Nodes (25): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+17 more)

### Community 7 - "observe.ts"
Cohesion: 0.20
Nodes (15): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+7 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.23
Nodes (17): Approval, connect(), check(), ended(), inspect(), owners, Peer, Verify (+9 more)

### Community 9 - "ref_node_child_process"
Cohesion: 0.11
Nodes (13): all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync } (+5 more)

### Community 10 - "identity"
Cohesion: 0.13
Nodes (31): claude, codex, cursor, desktop, grok, clients, hook(), validWorkspace() (+23 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `agents/connection.ts`, `request.ts`, `cli.ts`, `operate.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `ref_node_fs`, `request.ts`, `cli.ts`, `operate.ts`, `agents/connection.ts`, `identity`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `ref_node_fs` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `request.ts`, `access.ts`, `operate.ts`, `observe.ts`, `agents/connection.ts`, `identity`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `ref_node_child_process` be split into smaller, more focused modules?**
  _Cohesion score 0.10869565217391304 - nodes in this community are weakly interconnected._