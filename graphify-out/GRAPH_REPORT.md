# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 120 files · ~24,011 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 478 nodes · 1766 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7f0bcb53`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cli.ts
- agents/connection.ts
- access.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- ref_node_fs
- ask/review.ts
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

## Communities (11 total, 1 thin omitted)

### Community 0 - "cli.ts"
Cohesion: 0.08
Nodes (63): macPanel(), claude, codex, args, autoSettings(), baselineConfig(), configuration(), file (+55 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.09
Nodes (55): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+47 more)

### Community 2 - "access.ts"
Cohesion: 0.11
Nodes (46): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+38 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "ref_node_fs"
Cohesion: 0.09
Nodes (26): verify(), visit(), skill, desktopSignal(), signal, manual(), learningInstructions, learningTools (+18 more)

### Community 8 - "ask/review.ts"
Cohesion: 0.06
Nodes (27): all, changes, sha, cli, cwd, env, home, render (+19 more)

### Community 9 - "compatibility.ts"
Cohesion: 0.27
Nodes (12): setLearning(), localDay(), expire(), catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), hasLearning() (+4 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "access"
Cohesion: 0.08
Nodes (60): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, Field, Guidance, guidanceSchema (+52 more)

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 83 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `cli.ts` to `ask/review.ts`, `agents/connection.ts`, `access.ts`, `access`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07784743991640543 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access` to `cli.ts`, `agents/connection.ts`, `access.ts`, `ref_node_fs`, `compatibility.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09151138716356108 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `cli.ts`, `agents/connection.ts`, `access`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11055900621118013 - nodes in this community are weakly interconnected._