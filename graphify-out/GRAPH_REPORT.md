# Graph Report - project-memory  (2026-12-13)

## Corpus Check
- 54 files · ~9,096 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 203 nodes · 586 edges · 8 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `abd9542e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- access.ts
- hook.ts
- Local viewer and storage safety
- cli.ts
- Pull request checks
- request.ts
- Wiki automation checks

## God Nodes (most connected - your core abstractions)
1. `policy()` - 18 edges
2. `request()` - 17 edges
3. `run()` - 16 edges
4. `Store` - 16 edges
5. `identity()` - 14 edges
6. `access()` - 14 edges
7. `operate()` - 13 edges
8. `observe()` - 11 edges
9. `clean()` - 11 edges
10. `exact()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs
- `configuration()` --calls--> `exact()`  [EXTRACTED]
  server/agents/configuration.ts → server/privacy/filter.ts
- `hook()` --calls--> `operate()`  [EXTRACTED]
  server/agents/hook.ts → server/sessions/operate.ts

## Import Cycles
- None detected.

## Communities (8 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.09
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "access.ts"
Cohesion: 0.12
Nodes (24): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+16 more)

### Community 2 - "hook.ts"
Cohesion: 0.17
Nodes (15): claude, codex, cursor, desktop, grok, hook(), codexHost(), excludedModes() (+7 more)

### Community 3 - "Local viewer and storage safety"
Cohesion: 0.16
Nodes (9): verify(), visit(), all, changes, sha, owned(), storage(), serveViewer() (+1 more)

### Community 4 - "cli.ts"
Cohesion: 0.12
Nodes (22): args, autoSettings(), configuration(), file, settings(), clients, trial(), workflows (+14 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "request.ts"
Cohesion: 0.24
Nodes (21): record(), checkpoint(), details(), correct(), claim(), clean(), exact(), hasCredentialAssignment() (+13 more)

### Community 7 - "Wiki automation checks"
Cohesion: 0.33
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fields()` connect `cli.ts` to `request.ts`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `run()` (e.g. with `disable()` and `policy()`) actually correct?**
  _`run()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.08943089430894309 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `hook.ts`, `Local viewer and storage safety`, `cli.ts`, `request.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12012012012012012 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `access.ts`, `hook.ts`, `request.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12043010752688173 - nodes in this community are weakly interconnected._