# Graph Report - project-memory  (2026-12-13)

## Corpus Check
- 49 files · ~8,510 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 189 nodes · 538 edges · 9 communities
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `291b40fc`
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
- detail-html.cjs

## God Nodes (most connected - your core abstractions)
1. `policy()` - 18 edges
2. `run()` - 16 edges
3. `request()` - 16 edges
4. `identity()` - 14 edges
5. `Store` - 14 edges
6. `access()` - 14 edges
7. `operate()` - 13 edges
8. `clean()` - 11 edges
9. `exact()` - 11 edges
10. `preview()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `refresh()` --calls--> `writeDetailHtml()`  [EXTRACTED]
  scripts/graphify/refresh.cjs → scripts/graphify/detail-html.cjs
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

## Communities (9 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (23): all, changes, sha, changedPaths(), { execFileSync }, files, isMapInput(), mapOnly() (+15 more)

### Community 1 - "bind.ts"
Cohesion: 0.16
Nodes (19): observe(), record(), reasons, skip(), SkipReason, forms, Result, summarize() (+11 more)

### Community 2 - "hook.ts"
Cohesion: 0.18
Nodes (11): claude, codex, cursor, desktop, grok, hook(), codexHost(), excludedModes() (+3 more)

### Community 3 - "Local viewer and storage safety"
Cohesion: 0.17
Nodes (11): verify(), visit(), defaultHome(), owned(), storage(), expire(), access(), ensureSkipCounts() (+3 more)

### Community 4 - "cli.ts"
Cohesion: 0.12
Nodes (22): args, autoSettings(), configuration(), file, settings(), clients, trial(), workflows (+14 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "request.ts"
Cohesion: 0.29
Nodes (16): checkpoint(), details(), correct(), claim(), clean(), exact(), hasCredentialAssignment(), slug() (+8 more)

### Community 7 - "Wiki automation checks"
Cohesion: 0.33
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 8 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fields()` connect `cli.ts` to `bind.ts`, `request.ts`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `run()` (e.g. with `disable()` and `policy()`) actually correct?**
  _`run()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09672830725462304 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `Local viewer and storage safety` to `hook.ts`, `cli.ts`, `request.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12473118279569892 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `bind.ts`, `Local viewer and storage safety`, `request.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._