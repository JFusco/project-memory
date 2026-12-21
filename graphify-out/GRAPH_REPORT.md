# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 173 files · ~43,485 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: .plist 1)

## Summary
- 905 nodes · 2765 edges · 33 communities (21 shown, 12 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 84 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `154f25ad`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- cli.ts
- access
- access.ts
- Selection
- publish-refresh.cjs
- identity.ts
- Panel
- validate_pr_body.cjs
- build-review.sh
- Bridge
- agents/connection.ts
- hook.ts
- dashboard.ts
- Dashboard
- pages.js
- navigation.js
- transitions.js
- AppKit
- LocalWebView
- LocalAssets
- pip.js
- render
- clients.js
- build-dashboard.sh
- activity.js
- components.js
- install-dashboard.sh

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

## Communities (33 total, 12 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.07
Nodes (69): lessonCall(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance, guidanceSchema (+61 more)

### Community 1 - "cli.ts"
Cohesion: 0.06
Nodes (42): verify(), visit(), skill, cli, cwd, env, home, render (+34 more)

### Community 2 - "access"
Cohesion: 0.12
Nodes (42): owner(), resumeFor(), run(), attempt(), close(), finish(), method(), forProject() (+34 more)

### Community 3 - "access.ts"
Cohesion: 0.11
Nodes (48): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+40 more)

### Community 4 - "Selection"
Cohesion: 0.06
Nodes (17): Darwin, Foundation, Folder, .current, Refusal, invalid, Selection, .labels (+9 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.06
Nodes (33): all, changes, sha, detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex() (+25 more)

### Community 7 - "identity.ts"
Cohesion: 0.05
Nodes (62): demo, choice(), macPanel(), reviewPanel(), windowPath, ask(), Panel, Show (+54 more)

### Community 9 - "Panel"
Cohesion: 0.39
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "Bridge"
Cohesion: 0.07
Nodes (7): Activity, Bridge, Reader, .stopped, flag(), integer(), Reply

### Community 13 - "agents/connection.ts"
Cohesion: 0.06
Nodes (52): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+44 more)

### Community 16 - "hook.ts"
Cohesion: 0.08
Nodes (31): automated(), claude, correlate(), Correlation, delegated(), missingEvidence, report(), sameChat() (+23 more)

### Community 17 - "dashboard.ts"
Cohesion: 0.08
Nodes (63): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, readBaseline() (+55 more)

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.29
Nodes (11): failed(), labels, menu(), picker(), post(), query(), render(), screenRoot (+3 more)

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

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "components.js"
Cohesion: 0.21
Nodes (9): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+1 more)

## Knowledge Gaps
- **9 isolated node(s):** `Security`, `refused`, `recoveryRequired`, `LC_ALL`, `.contents` (+4 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 215 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `validate.ts` to `cli.ts`, `access`, `access.ts`, `identity.ts`, `agents/connection.ts`, `hook.ts`, `dashboard.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **What connects `Security`, `refused`, `recoveryRequired` to the rest of the system?**
  _9 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06688963210702341 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access` to `validate.ts`, `cli.ts`, `access.ts`, `agents/connection.ts`, `hook.ts`, `dashboard.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06394230769230769 - nodes in this community are weakly interconnected._
- **Why does `publish()` connect `publish-refresh.cjs` to `components.js`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `access` be split into smaller, more focused modules?**
  _Cohesion score 0.1191919191919192 - nodes in this community are weakly interconnected._