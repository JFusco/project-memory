# Graph Report - project-memory  (2026-12-13)

## Corpus Check
- 62 files · ~10,904 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 234 nodes · 721 edges · 9 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4bd576c9`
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
- mcp/serve.ts

## God Nodes (most connected - your core abstractions)
1. `policy()` - 24 edges
2. `identity()` - 23 edges
3. `run()` - 22 edges
4. `Store` - 19 edges
5. `request()` - 18 edges
6. `access()` - 16 edges
7. `operate()` - 14 edges
8. `clean()` - 13 edges
9. `digest()` - 12 edges
10. `hook()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `approve()` --indirect_call--> `note()`  [INFERRED]
  server/baseline/approve.ts → server/baseline/note.ts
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
Cohesion: 0.09
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "access.ts"
Cohesion: 0.12
Nodes (24): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+16 more)

### Community 2 - "hook.ts"
Cohesion: 0.12
Nodes (27): claude, codex, cursor, desktop, grok, hook(), interactive(), validWorkspace() (+19 more)

### Community 3 - "Local viewer and storage safety"
Cohesion: 0.11
Nodes (15): verify(), visit(), all, changes, sha, foregroundMode(), blockedModes, Host (+7 more)

### Community 4 - "cli.ts"
Cohesion: 0.16
Nodes (23): args, autoSettings(), baselineConfig(), configuration(), file, settings(), launcher(), terminal() (+15 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "request.ts"
Cohesion: 0.25
Nodes (20): checkpoint(), details(), correct(), claim(), clean(), exact(), fields(), hasCredentialAssignment() (+12 more)

### Community 7 - "Wiki automation checks"
Cohesion: 0.33
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 8 - "mcp/serve.ts"
Cohesion: 0.32
Nodes (4): respond(), serve(), string, tools

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `hook.ts` to `cli.ts`, `request.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.08943089430894309 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `access.ts`, `hook.ts`, `request.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11711711711711711 - nodes in this community are weakly interconnected._
- **Why does `fields()` connect `request.ts` to `mcp/serve.ts`, `hook.ts`, `cli.ts`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `hook.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12317073170731707 - nodes in this community are weakly interconnected._