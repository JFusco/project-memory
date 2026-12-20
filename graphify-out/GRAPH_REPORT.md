# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 90 files · ~17,846 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 354 nodes · 1294 edges · 9 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2d36a8ed`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Store
- agents/connection.ts
- access.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- identity
- terminal.ts
- cli.ts
- agents/manual.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 40 edges
2. `Store` - 34 edges
3. `policy()` - 29 edges
4. `access()` - 25 edges
5. `run()` - 23 edges
6. `request()` - 22 edges
7. `fields()` - 19 edges
8. `digest()` - 19 edges
9. `Identity` - 18 edges
10. `connect()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (9 total, 0 thin omitted)

### Community 0 - "Store"
Cohesion: 0.20
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+19 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.09
Nodes (55): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+47 more)

### Community 2 - "access.ts"
Cohesion: 0.11
Nodes (27): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+19 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "identity"
Cohesion: 0.19
Nodes (25): approve(), evidence(), note(), Note, Section, section(), sections, owner() (+17 more)

### Community 6 - "terminal.ts"
Cohesion: 0.08
Nodes (23): verify(), visit(), all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies (+15 more)

### Community 7 - "cli.ts"
Cohesion: 0.09
Nodes (43): claude, codex, args, autoSettings(), baselineConfig(), configuration(), file, settings() (+35 more)

### Community 8 - "agents/manual.ts"
Cohesion: 0.21
Nodes (8): desktopSignal(), signal, respond(), chatTools, discoveryTools, manualTools, string, tools

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `cli.ts` to `Store`, `agents/connection.ts`, `identity`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09151138716356108 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `Store`, `agents/connection.ts`, `access.ts`, `identity`, `terminal.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10975609756097561 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `Store`, `agents/connection.ts`, `access.ts`, `identity`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._