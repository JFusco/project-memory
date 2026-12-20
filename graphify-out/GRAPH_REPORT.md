# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 101 files · ~19,816 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 411 nodes · 1404 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `530a84cd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- access.ts
- agents/connection.ts
- observe.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- identity
- terminal.ts
- cli.ts
- mcp/serve.ts
- grants.ts
- Panel
- build-review.sh
- validate.ts
- ask/review.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 41 edges
2. `Store` - 34 edges
3. `policy()` - 29 edges
4. `run()` - 26 edges
5. `access()` - 25 edges
6. `request()` - 22 edges
7. `fields()` - 21 edges
8. `digest()` - 21 edges
9. `clean()` - 19 edges
10. `Identity` - 19 edges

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

## Communities (14 total, 1 thin omitted)

### Community 0 - "access.ts"
Cohesion: 0.16
Nodes (35): reasons, checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+27 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.13
Nodes (39): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+31 more)

### Community 2 - "observe.ts"
Cohesion: 0.16
Nodes (18): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+10 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "identity"
Cohesion: 0.21
Nodes (21): approve(), evidence(), note(), Note, Section, section(), sections, owner() (+13 more)

### Community 6 - "terminal.ts"
Cohesion: 0.06
Nodes (33): verify(), visit(), all, changes, sha, skill, cli, cwd (+25 more)

### Community 7 - "cli.ts"
Cohesion: 0.09
Nodes (41): macPanel(), claude, codex, args, autoSettings(), baselineConfig(), configuration(), file (+33 more)

### Community 8 - "mcp/serve.ts"
Cohesion: 0.23
Nodes (8): desktopSignal(), signal, respond(), chatTools, discoveryTools, manualTools, string, tools

### Community 9 - "grants.ts"
Cohesion: 0.15
Nodes (23): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+15 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "validate.ts"
Cohesion: 0.14
Nodes (16): Field, narrative, Observation, observationSchema, Receipt, receiptSchema, Shape, Value (+8 more)

### Community 13 - "ask/review.ts"
Cohesion: 0.29
Nodes (7): windowPath, ask(), Panel, Show, reviewText(), transfer(), Operator

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 81 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `cli.ts` to `access.ts`, `agents/connection.ts`, `identity`, `grants.ts`, `ask/review.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `run()` (e.g. with `macPanel()` and `terminal()`) actually correct?**
  _`run()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12941176470588237 - nodes in this community are weakly interconnected._
- **Why does `clean()` connect `identity` to `access.ts`, `agents/connection.ts`, `observe.ts`, `cli.ts`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `access.ts`, `agents/connection.ts`, `observe.ts`, `terminal.ts`, `grants.ts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._