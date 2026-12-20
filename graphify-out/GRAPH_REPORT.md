# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 98 files · ~19,313 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 389 nodes · 1370 edges · 12 communities (11 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8f981673`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Store
- agents/connection.ts
- observe.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- identity
- terminal.ts
- identity
- cli.ts
- access.ts
- Panel
- build-review.sh

## God Nodes (most connected - your core abstractions)
1. `identity()` - 41 edges
2. `Store` - 34 edges
3. `policy()` - 29 edges
4. `run()` - 26 edges
5. `access()` - 25 edges
6. `request()` - 22 edges
7. `fields()` - 21 edges
8. `digest()` - 21 edges
9. `Identity` - 19 edges
10. `reviewTask()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `run()` --indirect_call--> `disable()`  [INFERRED]
  server/cli.ts → server/projects/configure.ts
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts
- `current()` --calls--> `identity()`  [EXTRACTED]
  server/sessions/operator.ts → server/projects/identity.ts

## Import Cycles
- None detected.

## Communities (12 total, 1 thin omitted)

### Community 0 - "Store"
Cohesion: 0.21
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+19 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.09
Nodes (55): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+47 more)

### Community 2 - "observe.ts"
Cohesion: 0.14
Nodes (20): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+12 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "identity"
Cohesion: 0.18
Nodes (29): approve(), evidence(), note(), Note, Section, section(), sections, owner() (+21 more)

### Community 6 - "terminal.ts"
Cohesion: 0.06
Nodes (33): verify(), visit(), all, changes, sha, skill, cli, cwd (+25 more)

### Community 7 - "identity"
Cohesion: 0.19
Nodes (15): claude, codex, cursor, desktop, grok, terminalBaseline(), hook(), interactive() (+7 more)

### Community 8 - "cli.ts"
Cohesion: 0.07
Nodes (36): macPanel(), windowPath, ask(), Panel, Show, reviewText(), transfer(), args (+28 more)

### Community 9 - "access.ts"
Cohesion: 0.39
Nodes (9): expire(), access(), catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), ensureSkipCounts(), initialize() (+1 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 72 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `cli.ts`, `agents/connection.ts`, `identity`, `Store`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `run()` (e.g. with `macPanel()` and `terminal()`) actually correct?**
  _`run()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09151138716356108 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `Store`, `agents/connection.ts`, `identity`, `terminal.ts`, `identity`, `cli.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `observe.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.135632183908046 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `identity` to `Store`, `agents/connection.ts`, `observe.ts`, `identity`, `cli.ts`, `access.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._