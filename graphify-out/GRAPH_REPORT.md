# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 128 files · ~26,567 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 531 nodes · 1906 edges · 21 communities (19 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cc858d52`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- mcp/serve.ts
- agents/connection.ts
- access.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- identity
- capture/activity.ts
- pilot.ts
- ref_node_child_process
- sharing/review.ts
- Panel
- build-review.sh
- access
- validate_wiki_pr_body.cjs
- request.ts
- cli.ts
- ref_node_fs
- demo.mjs
- agents/manual.ts
- architecture.mjs
- changed.mjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 51 edges
2. `Store` - 47 edges
3. `access()` - 34 edges
4. `policy()` - 31 edges
5. `digest()` - 27 edges
6. `run()` - 26 edges
7. `connect()` - 21 edges
8. `fields()` - 21 edges
9. `Identity` - 21 edges
10. `clean()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (21 total, 2 thin omitted)

### Community 0 - "mcp/serve.ts"
Cohesion: 0.19
Nodes (12): desktopSignal(), signal, learningInstructions, learningTools, lessonMessage(), respond(), chatTools, discoveryTools (+4 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.08
Nodes (62): ask(), Show, reviewText(), transfer(), Approval, connect(), check(), disconnect() (+54 more)

### Community 2 - "access.ts"
Cohesion: 0.21
Nodes (28): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+20 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "identity"
Cohesion: 0.16
Nodes (17): claude, codex, cursor, desktop, grok, hook(), normalize(), validWorkspace() (+9 more)

### Community 6 - "capture/activity.ts"
Cohesion: 0.22
Nodes (12): countActivity(), lengthBand(), bands, collector, promptLimit, reasons, SkipReason, skip() (+4 more)

### Community 7 - "pilot.ts"
Cohesion: 0.10
Nodes (22): desktopPilot(), request(), Launch, Peer, record(), turnId(), Verify, consultation() (+14 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.21
Nodes (8): foregroundMode(), blockedModes, Host, launcher(), terminal(), codexHost(), excludedModes(), interactive()

### Community 9 - "sharing/review.ts"
Cohesion: 0.16
Nodes (22): recordProof(), Card, Project, approveShare(), decision(), invalidate(), revokeShare(), setLearning() (+14 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "access"
Cohesion: 0.07
Nodes (62): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+54 more)

### Community 13 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 14 - "request.ts"
Cohesion: 0.14
Nodes (31): approve(), evidence(), note(), section(), sections, owner(), readBaseline(), viewBaseline() (+23 more)

### Community 15 - "cli.ts"
Cohesion: 0.17
Nodes (20): macPanel(), args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminalBaseline() (+12 more)

### Community 16 - "ref_node_fs"
Cohesion: 0.27
Nodes (9): skill, owned(), storage(), checkSidecars(), stat(), storeFile(), verify(), serveViewer() (+1 more)

### Community 17 - "demo.mjs"
Cohesion: 0.13
Nodes (9): cli, cwd, env, home, render, root, skill, windowPath (+1 more)

### Community 18 - "agents/manual.ts"
Cohesion: 0.39
Nodes (4): manual(), serve(), isolatedHome(), defaultHome()

### Community 20 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 100 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `agents/connection.ts`, `access.ts`, `pilot.ts`, `ref_node_child_process`, `access`, `request.ts`, `cli.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07822135670236936 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access` to `agents/connection.ts`, `access.ts`, `identity`, `ref_node_child_process`, `sharing/review.ts`, `request.ts`, `cli.ts`, `ref_node_fs`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `agents/connection.ts`, `identity`, `capture/activity.ts`, `sharing/review.ts`, `access`, `request.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `pilot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09852216748768473 - nodes in this community are weakly interconnected._