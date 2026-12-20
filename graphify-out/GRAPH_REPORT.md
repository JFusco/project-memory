# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 81 files · ~15,372 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 313 nodes · 1099 edges · 10 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `57ed9927`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- request.ts
- access.ts
- cli.ts
- Pull request checks
- operate.ts
- observe.ts
- agents/connection.ts
- terminal.ts
- identity

## God Nodes (most connected - your core abstractions)
1. `identity()` - 32 edges
2. `Store` - 29 edges
3. `policy()` - 29 edges
4. `run()` - 23 edges
5. `request()` - 22 edges
6. `access()` - 20 edges
7. `clean()` - 17 edges
8. `fields()` - 17 edges
9. `digest()` - 17 edges
10. `connect()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `check()` --indirect_call--> `verify()`  [INFERRED]
  server/agents/connection.ts → server/store/file.ts
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "request.ts"
Cohesion: 0.17
Nodes (17): verify(), visit(), refresh(), fields(), slug(), owned(), storage(), projectRecords() (+9 more)

### Community 3 - "access.ts"
Cohesion: 0.30
Nodes (12): clearGrants(), key(), Recipient, setPermission(), catalog(), checkCompatibility(), supportedLayouts(), hasDiscoveryLayout() (+4 more)

### Community 4 - "cli.ts"
Cohesion: 0.15
Nodes (23): args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminalBaseline(), clients (+15 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "operate.ts"
Cohesion: 0.18
Nodes (29): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+21 more)

### Community 7 - "observe.ts"
Cohesion: 0.12
Nodes (22): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+14 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.12
Nodes (27): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+19 more)

### Community 9 - "terminal.ts"
Cohesion: 0.10
Nodes (16): all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync } (+8 more)

### Community 10 - "identity"
Cohesion: 0.13
Nodes (30): claude, codex, cursor, desktop, grok, hook(), validWorkspace(), approve() (+22 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `request.ts`, `access.ts`, `cli.ts`, `operate.ts`, `observe.ts`, `agents/connection.ts`, `terminal.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `request.ts`, `access.ts`, `operate.ts`, `observe.ts`, `agents/connection.ts`, `terminal.ts`, `identity`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1477832512315271 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `request.ts`, `access.ts`, `operate.ts`, `observe.ts`, `agents/connection.ts`, `terminal.ts`, `identity`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `observe.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12310606060606061 - nodes in this community are weakly interconnected._