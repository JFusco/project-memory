# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 119 files · ~23,969 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 478 nodes · 1760 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1837322b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cli.ts
- sessions/connection.ts
- access.ts
- publish-refresh.cjs
- agents/connection.ts
- ref_node_fs
- grants.ts
- Panel
- build-review.sh
- access

## God Nodes (most connected - your core abstractions)
1. `identity()` - 49 edges
2. `Store` - 45 edges
3. `access()` - 34 edges
4. `policy()` - 31 edges
5. `digest()` - 27 edges
6. `run()` - 26 edges
7. `request()` - 22 edges
8. `fields()` - 21 edges
9. `clean()` - 19 edges
10. `Identity` - 19 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (10 total, 1 thin omitted)

### Community 0 - "cli.ts"
Cohesion: 0.07
Nodes (64): macPanel(), windowPath, ask(), Panel, Show, reviewText(), transfer(), claude (+56 more)

### Community 1 - "sessions/connection.ts"
Cohesion: 0.17
Nodes (28): resumeFor(), title(), autosave(), Binding, catalog(), choices(), choose(), assign() (+20 more)

### Community 2 - "access.ts"
Cohesion: 0.09
Nodes (52): manual(), countActivity(), lengthBand(), context(), cues, observe(), bands, collector (+44 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 5 - "agents/connection.ts"
Cohesion: 0.12
Nodes (24): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+16 more)

### Community 8 - "ref_node_fs"
Cohesion: 0.05
Nodes (41): verify(), visit(), all, changes, sha, skill, cli, cwd (+33 more)

### Community 9 - "grants.ts"
Cohesion: 0.13
Nodes (28): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+20 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "access"
Cohesion: 0.08
Nodes (61): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, Field, Guidance, guidanceSchema (+53 more)

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 84 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `cli.ts` to `sessions/connection.ts`, `access.ts`, `agents/connection.ts`, `grants.ts`, `access`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06613891726251277 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access` to `cli.ts`, `sessions/connection.ts`, `access.ts`, `agents/connection.ts`, `ref_node_fs`, `grants.ts`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09123757904245709 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `cli.ts`, `grants.ts`, `access`, `sessions/connection.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._