# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 120 files · ~24,023 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 480 nodes · 1769 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0f946d99`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cli.ts
- agents/connection.ts
- access.ts
- publish-refresh.cjs
- capture/activity.ts
- mcp/serve.ts
- ref_node_fs
- grants.ts
- Panel
- build-review.sh
- validate.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 49 edges
2. `Store` - 46 edges
3. `access()` - 34 edges
4. `policy()` - 31 edges
5. `digest()` - 27 edges
6. `run()` - 26 edges
7. `fields()` - 21 edges
8. `clean()` - 19 edges
9. `Identity` - 19 edges
10. `reviewTask()` - 19 edges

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

## Communities (11 total, 1 thin omitted)

### Community 0 - "cli.ts"
Cohesion: 0.07
Nodes (69): macPanel(), windowPath, Panel, claude, codex, args, autoSettings(), baselineConfig() (+61 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.11
Nodes (45): ask(), Show, reviewText(), transfer(), Approval, connect(), check(), disconnect() (+37 more)

### Community 2 - "access.ts"
Cohesion: 0.21
Nodes (29): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+21 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "capture/activity.ts"
Cohesion: 0.13
Nodes (20): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+12 more)

### Community 5 - "mcp/serve.ts"
Cohesion: 0.16
Nodes (12): desktopSignal(), signal, manual(), learningInstructions, lessonMessage(), respond(), serve(), chatTools (+4 more)

### Community 8 - "ref_node_fs"
Cohesion: 0.05
Nodes (41): verify(), visit(), all, changes, sha, skill, cli, cwd (+33 more)

### Community 9 - "grants.ts"
Cohesion: 0.14
Nodes (26): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+18 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "validate.ts"
Cohesion: 0.08
Nodes (57): lessonCall(), attemptKey(), recordCandidate(), skipped, Field, Guidance, guidanceSchema, narrative (+49 more)

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 84 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `cli.ts` to `agents/connection.ts`, `access.ts`, `validate.ts`, `grants.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06786941580756013 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `agents/connection.ts`, `access.ts`, `capture/activity.ts`, `ref_node_fs`, `grants.ts`, `validate.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10753945061367622 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `cli.ts`, `agents/connection.ts`, `capture/activity.ts`, `grants.ts`, `validate.ts`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._