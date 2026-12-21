# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 133 files · ~28,466 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 565 nodes · 2003 edges · 22 communities (20 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6c9e3a20`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- identity
- operator.ts
- access.ts
- ref_node_fs
- publish-refresh.cjs
- sharing/review.ts
- pilot.ts
- agents/connection.ts
- Panel
- validate_pr_body.cjs
- build-review.sh
- attempt.ts
- policy
- cli.ts
- demo.mjs
- ref_node_child_process
- refresh.cjs
- validate_wiki_pr_body.cjs
- changed.mjs
- detail-html.cjs
- visit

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
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `request()` --indirect_call--> `source()`  [INFERRED]
  server/agents/codex/pilot.ts → server/lessons/source.ts
- `desktopSignal()` --calls--> `respond()`  [EXTRACTED]
  server/agents/cursor/signal.ts → server/mcp/serve.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts

## Import Cycles
- None detected.

## Communities (22 total, 2 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.08
Nodes (67): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+59 more)

### Community 1 - "identity"
Cohesion: 0.15
Nodes (30): approve(), ownerGone(), evidence(), note(), section(), sections, owner(), readBaseline() (+22 more)

### Community 2 - "operator.ts"
Cohesion: 0.12
Nodes (35): ask(), Show, reviewText(), transfer(), connect(), check(), disconnect(), verifySource() (+27 more)

### Community 3 - "access.ts"
Cohesion: 0.20
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+19 more)

### Community 4 - "ref_node_fs"
Cohesion: 0.23
Nodes (9): skill, owned(), storage(), checkSidecars(), stat(), storeFile(), verify(), serveViewer() (+1 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.20
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 6 - "sharing/review.ts"
Cohesion: 0.19
Nodes (18): recordProof(), Card, Project, approveShare(), decision(), invalidate(), revokeShare(), catalog() (+10 more)

### Community 7 - "pilot.ts"
Cohesion: 0.08
Nodes (37): demo, automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat() (+29 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.10
Nodes (29): Approval, owners, Peer, Verify, desktopTitles(), approved(), timely(), Invocation (+21 more)

### Community 9 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "attempt.ts"
Cohesion: 0.13
Nodes (18): Link, attempt(), close(), finish(), method(), Probe, Sample, Selection (+10 more)

### Community 13 - "policy"
Cohesion: 0.11
Nodes (26): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+18 more)

### Community 14 - "cli.ts"
Cohesion: 0.07
Nodes (39): choice(), macPanel(), pickExample(), windowPath, Panel, claude, codex, args (+31 more)

### Community 15 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 16 - "ref_node_child_process"
Cohesion: 0.23
Nodes (5): foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 17 - "refresh.cjs"
Cohesion: 0.24
Nodes (13): writeDetailHtml(), changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync } (+5 more)

### Community 18 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 19 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

### Community 20 - "detail-html.cjs"
Cohesion: 0.38
Nodes (4): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), createDetailIndex()

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 107 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `operator.ts`, `access.ts`, `pilot.ts`, `agents/connection.ts`, `policy`, `cli.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07595515900251659 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `validate.ts`, `identity`, `operator.ts`, `access.ts`, `ref_node_fs`, `sharing/review.ts`, `agents/connection.ts`, `policy`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.1468599033816425 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `validate.ts` to `identity`, `operator.ts`, `access.ts`, `sharing/review.ts`, `agents/connection.ts`, `policy`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `operator.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11740890688259109 - nodes in this community are weakly interconnected._