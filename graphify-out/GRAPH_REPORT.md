# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 105 files · ~20,657 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 423 nodes · 1476 edges · 13 communities (12 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3ae5caf7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Store
- agents/connection.ts
- observe.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- request.ts
- terminal.ts
- identity
- cli.ts
- access.ts
- Panel
- build-review.sh
- validate.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 44 edges
2. `Store` - 37 edges
3. `policy()` - 31 edges
4. `run()` - 26 edges
5. `access()` - 25 edges
6. `digest()` - 23 edges
7. `request()` - 22 edges
8. `fields()` - 21 edges
9. `clean()` - 19 edges
10. `Identity` - 19 edges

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

## Communities (13 total, 1 thin omitted)

### Community 0 - "Store"
Cohesion: 0.20
Nodes (28): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+20 more)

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

### Community 5 - "request.ts"
Cohesion: 0.17
Nodes (15): verify(), visit(), refresh(), trial(), workflows, clean(), fields(), hasCredentialAssignment() (+7 more)

### Community 6 - "terminal.ts"
Cohesion: 0.07
Nodes (21): all, changes, sha, cli, cwd, env, home, render (+13 more)

### Community 7 - "identity"
Cohesion: 0.12
Nodes (35): claude, codex, cursor, desktop, grok, terminalBaseline(), clients, hook() (+27 more)

### Community 8 - "cli.ts"
Cohesion: 0.07
Nodes (43): skill, macPanel(), windowPath, ask(), Panel, Show, reviewText(), transfer() (+35 more)

### Community 9 - "access.ts"
Cohesion: 0.30
Nodes (13): learningEpoch(), setLearning(), expire(), access(), catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery() (+5 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "validate.ts"
Cohesion: 0.13
Nodes (19): recordCandidate(), skipped, Field, narrative, Observation, observationSchema, Receipt, receiptSchema (+11 more)

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 82 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `Store`, `agents/connection.ts`, `request.ts`, `cli.ts`, `validate.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `run()` (e.g. with `macPanel()` and `terminal()`) actually correct?**
  _`run()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09151138716356108 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `Store`, `agents/connection.ts`, `request.ts`, `identity`, `cli.ts`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `observe.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14039408866995073 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `Store` to `agents/connection.ts`, `observe.ts`, `request.ts`, `identity`, `access.ts`, `validate.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._