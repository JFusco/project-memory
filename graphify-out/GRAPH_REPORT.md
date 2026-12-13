# Graph Report - project-memory  (2026-12-13)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 165 nodes · 474 edges · 9 communities (8 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5215defa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- Session capture, handoffs and retrieval
- Agent hooks and workspace identity
- Local viewer and storage safety
- MCP tools and input validation
- Pull request checks
- Code map rendering
- Wiki automation checks
- Schema and retention

## God Nodes (most connected - your core abstractions)
1. `policy()` - 16 edges
2. `request()` - 15 edges
3. `run()` - 15 edges
4. `operate()` - 13 edges
5. `identity()` - 13 edges
6. `access()` - 13 edges
7. `Store` - 11 edges
8. `clean()` - 11 edges
9. `exact()` - 11 edges
10. `preview()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `run()` --indirect_call--> `disable()`  [INFERRED]
  server/cli.ts → server/projects/configure.ts
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (9 total, 1 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (23): all, changes, sha, changedPaths(), { execFileSync }, files, isMapInput(), mapOnly() (+15 more)

### Community 1 - "Session capture, handoffs and retrieval"
Cohesion: 0.23
Nodes (25): observe(), topics, record(), checkpoint(), details(), correct(), claim(), clean() (+17 more)

### Community 2 - "Agent hooks and workspace identity"
Cohesion: 0.12
Nodes (21): claude, codex, configuration(), cursor, desktop, grok, clients, hook() (+13 more)

### Community 3 - "Local viewer and storage safety"
Cohesion: 0.21
Nodes (7): verify(), visit(), defaultHome(), owned(), storage(), serveViewer(), recover()

### Community 4 - "MCP tools and input validation"
Cohesion: 0.31
Nodes (5): respond(), serve(), string, tools, fields()

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "Code map rendering"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 7 - "Wiki automation checks"
Cohesion: 0.33
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fields()` connect `MCP tools and input validation` to `Session capture, handoffs and retrieval`, `Agent hooks and workspace identity`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `run()` (e.g. with `disable()` and `policy()`) actually correct?**
  _`run()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09672830725462304 - nodes in this community are weakly interconnected._
- **Why does `identity()` connect `Agent hooks and workspace identity` to `Session capture, handoffs and retrieval`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `Agent hooks and workspace identity` be split into smaller, more focused modules?**
  _Cohesion score 0.12299465240641712 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `Agent hooks and workspace identity` to `Schema and retention`, `Session capture, handoffs and retrieval`, `Local viewer and storage safety`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._