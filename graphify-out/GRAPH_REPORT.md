# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 165 files · ~39,805 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: .plist 1)

## Summary
- 832 nodes · 2640 edges · 34 communities (25 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `254de061`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- cli.ts
- agents/connection.ts
- access.ts
- viewer/activity.ts
- publish-refresh.cjs
- save-proposal.ts
- save-request.ts
- compatibility.ts
- Panel
- validate_pr_body.cjs
- build-review.sh
- Bridge
- pilot.ts
- ref_node_fs
- correlation.ts
- hook.ts
- identity
- Dashboard
- ask/review.ts
- pages.js
- navigation.js
- resume-saved.ts
- transitions.js
- AppKit
- LocalWebView
- LocalAssets
- pip.js
- render
- clients.js
- build-dashboard.sh

## God Nodes (most connected - your core abstractions)
1. `identity()` - 64 edges
2. `Store` - 49 edges
3. `access()` - 38 edges
4. `policy()` - 36 edges
5. `digest()` - 31 edges
6. `Identity` - 29 edges
7. `run()` - 28 edges
8. `fields()` - 26 edges
9. `Dashboard` - 25 edges
10. `localReview()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `run()` --indirect_call--> `macPanel()`  [INFERRED]
  server/cli.ts → server/agents/ask/mac.ts
- `desktopReview()` --indirect_call--> `reviewPanel()`  [INFERRED]
  server/agents/codex/desktop-resume.ts → server/agents/ask/mac.ts
- `request()` --indirect_call--> `source()`  [INFERRED]
  server/agents/codex/pilot.ts → server/lessons/source.ts
- `desktopSignal()` --calls--> `respond()`  [EXTRACTED]
  server/agents/cursor/signal.ts → server/mcp/serve.ts

## Import Cycles
- None detected.

## Communities (34 total, 9 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.05
Nodes (83): Link, lessonCall(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+75 more)

### Community 1 - "cli.ts"
Cohesion: 0.08
Nodes (57): desktopReview(), args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminalBaseline() (+49 more)

### Community 2 - "agents/connection.ts"
Cohesion: 0.08
Nodes (69): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+61 more)

### Community 3 - "access.ts"
Cohesion: 0.20
Nodes (29): baselineContext(), record(), checkpoint(), details(), correct(), claim(), current(), resume() (+21 more)

### Community 4 - "viewer/activity.ts"
Cohesion: 0.13
Nodes (21): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+13 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (34): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+26 more)

### Community 6 - "save-proposal.ts"
Cohesion: 0.06
Nodes (30): demo, choice(), macPanel(), reviewPanel(), windowPath, resumeDemo(), ReviewConnection, serveResume() (+22 more)

### Community 7 - "save-request.ts"
Cohesion: 0.15
Nodes (22): validTurn(), address(), Frame, inputSchema, resumeRequest(), fresh(), request(), Selection (+14 more)

### Community 8 - "compatibility.ts"
Cohesion: 0.23
Nodes (14): setLearning(), cutoff(), expire(), catalog(), checkCompatibility(), supportedLayouts(), hasLearning(), initializeLearning() (+6 more)

### Community 9 - "Panel"
Cohesion: 0.39
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "Bridge"
Cohesion: 0.05
Nodes (14): Darwin, Foundation, Bridge, Reader, .stopped, flag(), integer(), Reply (+6 more)

### Community 13 - "pilot.ts"
Cohesion: 0.24
Nodes (9): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+1 more)

### Community 14 - "ref_node_fs"
Cohesion: 0.05
Nodes (38): verify(), visit(), all, changes, sha, skill, cli, cwd (+30 more)

### Community 15 - "correlation.ts"
Cohesion: 0.33
Nodes (10): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+2 more)

### Community 16 - "hook.ts"
Cohesion: 0.24
Nodes (6): claude, codex, cursor, desktop, grok, clients

### Community 17 - "identity"
Cohesion: 0.25
Nodes (12): hook(), normalize(), validWorkspace(), firstContext(), observe(), digest(), identify(), identity() (+4 more)

### Community 19 - "ask/review.ts"
Cohesion: 0.30
Nodes (11): ask(), Show, replacement(), reviewText(), savedTime(), transfer(), Note, Operator (+3 more)

### Community 20 - "pages.js"
Cohesion: 0.35
Nodes (12): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+4 more)

### Community 21 - "navigation.js"
Cohesion: 0.29
Nodes (11): failed(), labels, menu(), picker(), post(), query(), render(), screenRoot (+3 more)

### Community 22 - "resume-saved.ts"
Cohesion: 0.24
Nodes (6): Panel, desktopHost(), examples, Pick, resumeSaved(), comparison()

### Community 23 - "transitions.js"
Cohesion: 0.29
Nodes (9): canMove(), ease, reduced, runMotion(), runningMotions, showMotion(), stopMotion(), tabGroups (+1 more)

### Community 24 - "AppKit"
Cohesion: 0.31
Nodes (3): AppKit, Launch, WebKit

### Community 28 - "pip.js"
Cohesion: 0.40
Nodes (4): fitPip(), opts, pal, place()

### Community 30 - "clients.js"
Cohesion: 0.50
Nodes (3): clientName(), clients, connections()

## Knowledge Gaps
- **6 isolated node(s):** `LC_ALL`, `.contents`, `Darwin`, `.stopped`, `invalid` (+1 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 192 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `cli.ts`, `agents/connection.ts`, `access.ts`, `save-request.ts`, `pilot.ts`, `ref_node_fs`, `correlation.ts`, `hook.ts`, `ask/review.ts`, `resume-saved.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `LC_ALL`, `.contents`, `Darwin` to the rest of the system?**
  _6 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.053606065949567974 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `validate.ts`, `agents/connection.ts`, `access.ts`, `compatibility.ts`, `ref_node_fs`, `hook.ts`, `identity`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08421052631578947 - nodes in this community are weakly interconnected._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07688098495212038 - nodes in this community are weakly interconnected._
- **Should `viewer/activity.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12561576354679804 - nodes in this community are weakly interconnected._