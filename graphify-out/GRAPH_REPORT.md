# Graph Report - project-memory  (2026-12-19)

## Corpus Check
- 70 files · ~13,006 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 274 nodes · 886 edges · 12 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e48036ec`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- access.ts
- identity
- Local viewer and storage safety
- cli.ts
- Pull request checks
- request.ts
- observe.ts
- agents/connection.ts
- validate_wiki_pr_body.cjs
- hook.ts
- mcp/serve.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 27 edges
2. `policy()` - 27 edges
3. `run()` - 23 edges
4. `Store` - 23 edges
5. `request()` - 22 edges
6. `access()` - 18 edges
7. `digest()` - 17 edges
8. `clean()` - 15 edges
9. `fields()` - 15 edges
10. `operate()` - 14 edges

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

## Communities (12 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.09
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "access.ts"
Cohesion: 0.37
Nodes (7): localDay(), expire(), catalog(), checkCompatibility(), supportedLayouts(), ensureSkipCounts(), initialize()

### Community 2 - "identity"
Cohesion: 0.21
Nodes (21): validWorkspace(), approve(), ownerGone(), evidence(), note(), Note, Section, section() (+13 more)

### Community 3 - "Local viewer and storage safety"
Cohesion: 0.11
Nodes (19): verify(), visit(), all, changes, sha, foregroundMode(), blockedModes, Host (+11 more)

### Community 4 - "cli.ts"
Cohesion: 0.14
Nodes (26): args, autoSettings(), baselineConfig(), configuration(), file, settings(), launcher(), terminal() (+18 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "request.ts"
Cohesion: 0.17
Nodes (27): reasons, record(), checkpoint(), details(), correct(), claim(), clean(), exact() (+19 more)

### Community 7 - "observe.ts"
Cohesion: 0.17
Nodes (18): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+10 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.23
Nodes (17): Approval, connect(), check(), ended(), inspect(), owners, Peer, Verify (+9 more)

### Community 9 - "validate_wiki_pr_body.cjs"
Cohesion: 0.33
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 10 - "hook.ts"
Cohesion: 0.27
Nodes (5): claude, codex, cursor, desktop, grok

### Community 11 - "mcp/serve.ts"
Cohesion: 0.32
Nodes (4): respond(), serve(), string, tools

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `cli.ts`, `request.ts`, `observe.ts`, `agents/connection.ts`, `hook.ts`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.08943089430894309 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `access.ts`, `Local viewer and storage safety`, `request.ts`, `agents/connection.ts`, `hook.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Local viewer and storage safety` be split into smaller, more focused modules?**
  _Cohesion score 0.10756302521008404 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `access.ts`, `identity`, `request.ts`, `observe.ts`, `agents/connection.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1431451612903226 - nodes in this community are weakly interconnected._