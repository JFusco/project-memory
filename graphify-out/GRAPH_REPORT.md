# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 130 files · ~27,307 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 544 nodes · 1950 edges · 20 communities (19 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d2b31d54`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- request.ts
- agents/connection.ts
- access.ts
- ref_node_fs
- publish-refresh.cjs
- access
- pilot.ts
- mcp/serve.ts
- Panel
- validate_pr_body.cjs
- build-review.sh
- identity
- capture/activity.ts
- cli.ts
- demo.mjs
- ref_node_child_process
- ask/review.ts
- validate_wiki_pr_body.cjs
- changed.mjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 52 edges
2. `Store` - 47 edges
3. `access()` - 34 edges
4. `policy()` - 31 edges
5. `digest()` - 27 edges
6. `run()` - 26 edges
7. `Identity` - 22 edges
8. `connect()` - 21 edges
9. `fields()` - 21 edges
10. `clean()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `request()` --indirect_call--> `source()`  [INFERRED]
  server/agents/codex/pilot.ts → server/lessons/source.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `run()` --indirect_call--> `disable()`  [INFERRED]
  server/cli.ts → server/projects/configure.ts
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts

## Import Cycles
- None detected.

## Communities (20 total, 1 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.07
Nodes (68): lessonCall(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance, guidanceSchema (+60 more)

### Community 1 - "request.ts"
Cohesion: 0.15
Nodes (29): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, owner() (+21 more)

### Community 2 - "agents/connection.ts"
Cohesion: 0.09
Nodes (57): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+49 more)

### Community 3 - "access.ts"
Cohesion: 0.20
Nodes (29): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+21 more)

### Community 4 - "ref_node_fs"
Cohesion: 0.24
Nodes (11): skill, isolatedHome(), defaultHome(), owned(), storage(), checkSidecars(), stat(), storeFile() (+3 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 6 - "access"
Cohesion: 0.30
Nodes (12): run(), setLearning(), access(), catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), hasLearning() (+4 more)

### Community 7 - "pilot.ts"
Cohesion: 0.08
Nodes (36): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+28 more)

### Community 8 - "mcp/serve.ts"
Cohesion: 0.19
Nodes (12): desktopSignal(), signal, learningInstructions, learningTools, lessonMessage(), respond(), chatTools, discoveryTools (+4 more)

### Community 9 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "identity"
Cohesion: 0.16
Nodes (19): claude, codex, cursor, desktop, grok, terminalBaseline(), hook(), interactive() (+11 more)

### Community 13 - "capture/activity.ts"
Cohesion: 0.13
Nodes (20): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+12 more)

### Community 14 - "cli.ts"
Cohesion: 0.17
Nodes (17): macPanel(), args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminal() (+9 more)

### Community 15 - "demo.mjs"
Cohesion: 0.13
Nodes (9): verify(), visit(), cli, cwd, env, home, render, root (+1 more)

### Community 16 - "ref_node_child_process"
Cohesion: 0.21
Nodes (6): foregroundMode(), blockedModes, Host, launcher(), codexHost(), excludedModes()

### Community 17 - "ask/review.ts"
Cohesion: 0.29
Nodes (7): windowPath, ask(), Panel, Show, reviewText(), transfer(), Operator

### Community 18 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 19 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 101 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `request.ts`, `agents/connection.ts`, `access.ts`, `pilot.ts`, `cli.ts`, `ask/review.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06691635455680399 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access` to `validate.ts`, `request.ts`, `agents/connection.ts`, `access.ts`, `ref_node_fs`, `identity`, `capture/activity.ts`, `cli.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0892018779342723 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `validate.ts`, `request.ts`, `agents/connection.ts`, `access`, `pilot.ts`, `identity`, `capture/activity.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._