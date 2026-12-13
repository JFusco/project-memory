# Graph Report - project-memory  (2026-12-13)

## Corpus Check
- 46 files · ~7,894 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 175 nodes · 508 edges · 8 communities
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `228604bb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- bind.ts
- hook.ts
- Local viewer and storage safety
- cli.ts
- Pull request checks
- request.ts
- Wiki automation checks

## God Nodes (most connected - your core abstractions)
1. `policy()` - 18 edges
2. `run()` - 16 edges
3. `request()` - 15 edges
4. `identity()` - 14 edges
5. `operate()` - 13 edges
6. `access()` - 13 edges
7. `Store` - 12 edges
8. `clean()` - 11 edges
9. `exact()` - 11 edges
10. `preview()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs
- `configuration()` --calls--> `exact()`  [EXTRACTED]
  server/agents/configuration.ts → server/privacy/filter.ts

## Import Cycles
- None detected.

## Communities (8 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.09
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "bind.ts"
Cohesion: 0.24
Nodes (17): observe(), topics, record(), checkpoint(), clean(), hasCredentialAssignment(), slug(), configure() (+9 more)

### Community 2 - "hook.ts"
Cohesion: 0.18
Nodes (11): claude, codex, cursor, desktop, grok, hook(), codexHost(), excludedModes() (+3 more)

### Community 3 - "Local viewer and storage safety"
Cohesion: 0.13
Nodes (11): verify(), visit(), all, changes, sha, defaultHome(), owned(), expire() (+3 more)

### Community 4 - "cli.ts"
Cohesion: 0.12
Nodes (19): args, autoSettings(), configuration(), file, settings(), clients, trial(), workflows (+11 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "request.ts"
Cohesion: 0.30
Nodes (13): correct(), claim(), exact(), storage(), forget(), Entry, history(), preview() (+5 more)

### Community 7 - "Wiki automation checks"
Cohesion: 0.33
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fields()` connect `cli.ts` to `bind.ts`, `request.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `run()` (e.g. with `disable()` and `policy()`) actually correct?**
  _`run()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.08943089430894309 - nodes in this community are weakly interconnected._
- **Why does `identity()` connect `hook.ts` to `bind.ts`, `cli.ts`, `request.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `Local viewer and storage safety` be split into smaller, more focused modules?**
  _Cohesion score 0.13405797101449277 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `Local viewer and storage safety` to `bind.ts`, `hook.ts`, `cli.ts`, `request.ts`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1225071225071225 - nodes in this community are weakly interconnected._