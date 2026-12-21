# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 173 files · ~43,386 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: .plist 1)

## Summary
- 904 nodes · 2762 edges · 46 communities (33 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 84 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `67663a50`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- cli.ts
- agents/connection.ts
- access.ts
- Selection
- publish-refresh.cjs
- mcp/serve.ts
- resume-request.ts
- compatibility.ts
- Panel
- validate_pr_body.cjs
- build-review.sh
- Bridge
- pilot.ts
- ref_node_fs
- correlation.ts
- hook.ts
- fields
- Dashboard
- ask/review.ts
- pages.js
- navigation.js
- identity
- transitions.js
- AppKit
- LocalWebView
- LocalAssets
- pip.js
- render
- clients.js
- build-dashboard.sh
- terminal.ts
- activity.js
- components.js
- dashboard.ts
- demo.mjs
- save-proposal.ts
- file.ts
- install-dashboard.sh
- mac.ts
- visit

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
- `Bridge` --calls--> `Selection`  [INFERRED]
  scripts/mac/dashboard/Native/Bridge.swift → scripts/mac/dashboard/Native/Selection.swift
- `run()` --indirect_call--> `macPanel()`  [INFERRED]
  server/cli.ts → server/agents/ask/mac.ts
- `desktopReview()` --indirect_call--> `reviewPanel()`  [INFERRED]
  server/agents/codex/desktop-resume.ts → server/agents/ask/mac.ts
- `request()` --indirect_call--> `source()`  [INFERRED]
  server/agents/codex/pilot.ts → server/lessons/source.ts

## Import Cycles
- None detected.

## Communities (46 total, 13 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.07
Nodes (70): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+62 more)

### Community 1 - "cli.ts"
Cohesion: 0.15
Nodes (21): desktopReview(), args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminalBaseline() (+13 more)

### Community 2 - "agents/connection.ts"
Cohesion: 0.08
Nodes (69): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+61 more)

### Community 3 - "access.ts"
Cohesion: 0.08
Nodes (67): baselineContext(), viewBaseline(), review(), countActivity(), lengthBand(), context(), cues, bands (+59 more)

### Community 4 - "Selection"
Cohesion: 0.06
Nodes (17): Darwin, Foundation, Folder, .current, Refusal, invalid, Selection, .labels (+9 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.06
Nodes (33): all, changes, sha, detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex() (+25 more)

### Community 6 - "mcp/serve.ts"
Cohesion: 0.11
Nodes (17): demo, resumeDemo(), ReviewConnection, serveResume(), disconnect(), release(), send(), desktopSignal() (+9 more)

### Community 7 - "resume-request.ts"
Cohesion: 0.16
Nodes (19): validTurn(), examples, Pick, address(), Frame, inputSchema, resumeRequest(), fresh() (+11 more)

### Community 8 - "compatibility.ts"
Cohesion: 0.35
Nodes (9): setLearning(), catalog(), checkCompatibility(), supportedLayouts(), hasLearning(), initializeLearning(), ensureSkipCounts(), initialize() (+1 more)

### Community 9 - "Panel"
Cohesion: 0.39
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "Bridge"
Cohesion: 0.07
Nodes (7): Activity, Bridge, Reader, .stopped, flag(), integer(), Reply

### Community 13 - "pilot.ts"
Cohesion: 0.10
Nodes (23): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+15 more)

### Community 14 - "ref_node_fs"
Cohesion: 0.19
Nodes (8): skill, isolatedHome(), defaultHome(), storage(), dashboardRequest(), operations, serveViewer(), recover()

### Community 15 - "correlation.ts"
Cohesion: 0.29
Nodes (11): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+3 more)

### Community 16 - "hook.ts"
Cohesion: 0.18
Nodes (12): claude, codex, cursor, desktop, grok, hook(), normalize(), firstContext() (+4 more)

### Community 17 - "fields"
Cohesion: 0.29
Nodes (15): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, readBaseline() (+7 more)

### Community 19 - "ask/review.ts"
Cohesion: 0.28
Nodes (12): ask(), Show, replacement(), reviewText(), savedTime(), transfer(), reviewReference(), Note (+4 more)

### Community 20 - "pages.js"
Cohesion: 0.35
Nodes (12): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+4 more)

### Community 21 - "navigation.js"
Cohesion: 0.29
Nodes (11): failed(), labels, menu(), picker(), post(), query(), render(), screenRoot (+3 more)

### Community 22 - "identity"
Cohesion: 0.20
Nodes (12): Panel, desktopHost(), resumeSaved(), Address, Attempt, Frame, reviewSave(), SaveReview (+4 more)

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

### Community 34 - "terminal.ts"
Cohesion: 0.24
Nodes (8): foregroundMode(), blockedModes, Host, launcher(), terminal(), codexHost(), excludedModes(), interactive()

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "components.js"
Cohesion: 0.21
Nodes (9): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+1 more)

### Community 37 - "dashboard.ts"
Cohesion: 0.31
Nodes (9): capabilities(), read(), Snapshot, checkoutIdentity(), dashboard(), errors, failure(), Reply (+1 more)

### Community 38 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 39 - "save-proposal.ts"
Cohesion: 0.20
Nodes (9): destination, flat, grouped, note, properties, replacement, saveTools, text (+1 more)

### Community 40 - "file.ts"
Cohesion: 0.80
Nodes (5): owned(), checkSidecars(), stat(), storeFile(), verify()

### Community 42 - "mac.ts"
Cohesion: 0.60
Nodes (4): choice(), macPanel(), reviewPanel(), windowPath

## Knowledge Gaps
- **9 isolated node(s):** `Security`, `refused`, `recoveryRequired`, `LC_ALL`, `.contents` (+4 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 215 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `cli.ts`, `agents/connection.ts`, `terminal.ts`, `access.ts`, `dashboard.ts`, `resume-request.ts`, `pilot.ts`, `correlation.ts`, `hook.ts`, `fields`, `ask/review.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **What connects `Security`, `refused`, `recoveryRequired` to the rest of the system?**
  _9 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06615240766713418 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `agents/connection.ts` to `validate.ts`, `cli.ts`, `terminal.ts`, `access.ts`, `compatibility.ts`, `file.ts`, `hook.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07759103641456583 - nodes in this community are weakly interconnected._
- **Why does `publish()` connect `publish-refresh.cjs` to `components.js`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07730364873222016 - nodes in this community are weakly interconnected._