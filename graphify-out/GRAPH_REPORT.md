# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 120 files · ~24,011 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 480 nodes · 1768 edges · 12 communities (11 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `81e9dc45`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cli.ts
- agents/connection.ts
- access.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- ref_node_fs
- capture/activity.ts
- ref_node_child_process
- compatibility.ts
- Panel
- build-review.sh
- access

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
- `current()` --calls--> `identity()`  [EXTRACTED]
  server/sessions/operator.ts → server/projects/identity.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (12 total, 1 thin omitted)

### Community 0 - "cli.ts"
Cohesion: 0.07
Nodes (69): macPanel(), windowPath, ask(), Panel, Show, reviewText(), transfer(), claude (+61 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.08
Nodes (60): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+52 more)

### Community 2 - "access.ts"
Cohesion: 0.21
Nodes (28): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+20 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "ref_node_fs"
Cohesion: 0.09
Nodes (26): verify(), visit(), skill, desktopSignal(), signal, manual(), learningInstructions, learningTools (+18 more)

### Community 6 - "capture/activity.ts"
Cohesion: 0.13
Nodes (20): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+12 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.07
Nodes (20): all, changes, sha, cli, cwd, env, home, render (+12 more)

### Community 9 - "compatibility.ts"
Cohesion: 0.34
Nodes (9): setLearning(), catalog(), checkCompatibility(), supportedLayouts(), hasLearning(), initializeLearning(), ensureSkipCounts(), initialize() (+1 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "access"
Cohesion: 0.08
Nodes (57): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, Field, Guidance, guidanceSchema (+49 more)

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 85 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `cli.ts` to `agents/connection.ts`, `access.ts`, `access`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06858826004628656 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access` to `cli.ts`, `agents/connection.ts`, `access.ts`, `ref_node_fs`, `capture/activity.ts`, `compatibility.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08373205741626795 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `cli.ts`, `agents/connection.ts`, `capture/activity.ts`, `compatibility.ts`, `access`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._