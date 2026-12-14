# Graph Report - project-memory  (2026-12-14)

## Corpus Check
- 66 files · ~11,980 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 245 nodes · 792 edges · 9 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5b1a9270`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- access.ts
- identity.ts
- Local viewer and storage safety
- cli.ts
- Pull request checks
- request.ts
- hook.ts
- mcp/serve.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 24 edges
2. `policy()` - 24 edges
3. `run()` - 22 edges
4. `Store` - 22 edges
5. `request()` - 22 edges
6. `access()` - 16 edges
7. `clean()` - 15 edges
8. `fields()` - 15 edges
9. `digest()` - 14 edges
10. `operate()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs
- `configuration()` --calls--> `exact()`  [EXTRACTED]
  server/agents/configuration.ts → server/privacy/filter.ts
- `terminal()` --calls--> `interactive()`  [EXTRACTED]
  server/agents/grok/terminal.ts → server/agents/interactive.ts

## Import Cycles
- None detected.

## Communities (9 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.09
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "access.ts"
Cohesion: 0.12
Nodes (22): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+14 more)

### Community 2 - "identity.ts"
Cohesion: 0.21
Nodes (21): approve(), clear(), ownerGone(), evidence(), note(), Note, Section, section() (+13 more)

### Community 3 - "Local viewer and storage safety"
Cohesion: 0.08
Nodes (20): verify(), visit(), all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies (+12 more)

### Community 4 - "cli.ts"
Cohesion: 0.16
Nodes (22): args, autoSettings(), baselineConfig(), configuration(), file, settings(), launcher(), terminal() (+14 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "request.ts"
Cohesion: 0.21
Nodes (24): record(), checkpoint(), details(), correct(), claim(), clean(), exact(), fields() (+16 more)

### Community 7 - "hook.ts"
Cohesion: 0.19
Nodes (12): claude, codex, cursor, desktop, grok, hook(), interactive(), validWorkspace() (+4 more)

### Community 8 - "mcp/serve.ts"
Cohesion: 0.32
Nodes (4): respond(), serve(), string, tools

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity.ts` to `cli.ts`, `request.ts`, `hook.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.08943089430894309 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `access.ts`, `identity.ts`, `request.ts`, `hook.ts`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12222222222222222 - nodes in this community are weakly interconnected._
- **Why does `fields()` connect `request.ts` to `mcp/serve.ts`, `identity.ts`, `cli.ts`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `Local viewer and storage safety` be split into smaller, more focused modules?**
  _Cohesion score 0.08258258258258258 - nodes in this community are weakly interconnected._