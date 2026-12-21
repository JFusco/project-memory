# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 180 files · ~46,983 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 948 nodes · 2859 edges · 47 communities (34 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `05ba6e8b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- ref_node_fs
- dashboard.ts
- Store
- Selection
- ref_node_child_process
- desktop-resume.ts
- resume-request.ts
- terminal.ts
- Panel
- validate_pr_body.cjs
- build-review.sh
- Bridge
- ref_node_path
- validate_wiki_pr_body.cjs
- add-client.js
- agents/connection.ts
- filter.ts
- Dashboard
- access.ts
- pages.js
- navigation.js
- demo.mjs
- transitions.js
- AppKit
- LocalWebView
- LocalAssets
- pip.js
- render
- clients.js
- build-dashboard.sh
- architecture.mjs
- activity.js
- identity.ts
- client-details.js
- hook.ts
- cli.ts
- pilot.ts
- install-dashboard.sh
- save-request.ts
- components.js
- correlation.ts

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
- `receive()` --indirect_call--> `present()`  [INFERRED]
  scripts/mac/dashboard/codex-discovery.mjs → server/agents/cursor/reply.ts
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `transaction()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (47 total, 13 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.06
Nodes (78): lessonCall(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance, guidanceSchema (+70 more)

### Community 1 - "ref_node_fs"
Cohesion: 0.26
Nodes (9): skill, owned(), storage(), checkSidecars(), stat(), storeFile(), verify(), serveViewer() (+1 more)

### Community 2 - "dashboard.ts"
Cohesion: 0.10
Nodes (48): stamp(), owner(), resumeFor(), attempt(), close(), finish(), method(), forProject() (+40 more)

### Community 3 - "Store"
Cohesion: 0.10
Nodes (51): terminalBaseline(), baselineContext(), firstContext(), countActivity(), lengthBand(), context(), cues, observe() (+43 more)

### Community 4 - "Selection"
Cohesion: 0.06
Nodes (17): Darwin, Foundation, Folder, .current, Refusal, invalid, Selection, .labels (+9 more)

### Community 5 - "ref_node_child_process"
Cohesion: 0.05
Nodes (47): all, changes, sha, detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex() (+39 more)

### Community 6 - "desktop-resume.ts"
Cohesion: 0.12
Nodes (16): demo, choice(), macPanel(), reviewPanel(), windowPath, Panel, desktopHost(), desktopReview() (+8 more)

### Community 7 - "resume-request.ts"
Cohesion: 0.21
Nodes (16): validTurn(), address(), Frame, inputSchema, resumeRequest(), fresh(), request(), Selection (+8 more)

### Community 8 - "terminal.ts"
Cohesion: 0.24
Nodes (8): foregroundMode(), blockedModes, Host, launcher(), terminal(), codexHost(), excludedModes(), interactive()

### Community 9 - "Panel"
Cohesion: 0.39
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "Bridge"
Cohesion: 0.07
Nodes (7): Activity, Bridge, Reader, .stopped, flag(), integer(), Reply

### Community 13 - "ref_node_path"
Cohesion: 0.54
Nodes (4): isolatedHome(), defaultHome(), dashboardRequest(), operations

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "agents/connection.ts"
Cohesion: 0.07
Nodes (44): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+36 more)

### Community 17 - "filter.ts"
Cohesion: 0.13
Nodes (35): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+27 more)

### Community 19 - "access.ts"
Cohesion: 0.21
Nodes (18): run(), setLearning(), localDay(), cutoff(), expire(), access(), catalog(), checkCompatibility() (+10 more)

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.29
Nodes (11): failed(), labels, menu(), picker(), post(), query(), render(), screenRoot (+3 more)

### Community 22 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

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

### Community 36 - "identity.ts"
Cohesion: 0.20
Nodes (17): ask(), Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved(), reviewSave() (+9 more)

### Community 37 - "client-details.js"
Cohesion: 0.60
Nodes (5): availability, claudeCheck(), clientDetails(), terminalCheck(), terminalCommand()

### Community 38 - "hook.ts"
Cohesion: 0.17
Nodes (10): automated(), claude, codex, cursor, desktop, grok, clients, hook() (+2 more)

### Community 39 - "cli.ts"
Cohesion: 0.21
Nodes (14): args, autoSettings(), baselineConfig(), configuration(), file, settings(), clear(), ownerGone() (+6 more)

### Community 40 - "pilot.ts"
Cohesion: 0.20
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+3 more)

### Community 42 - "save-request.ts"
Cohesion: 0.15
Nodes (13): destination, flat, grouped, note, properties, replacement, saveProposal(), saveTools (+5 more)

### Community 44 - "components.js"
Cohesion: 0.21
Nodes (9): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+1 more)

### Community 46 - "correlation.ts"
Cohesion: 0.40
Nodes (9): correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout(), record() (+1 more)

## Knowledge Gaps
- **9 isolated node(s):** `Security`, `refused`, `recoveryRequired`, `LC_ALL`, `.contents` (+4 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 220 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `validate.ts` to `dashboard.ts`, `Store`, `identity.ts`, `desktop-resume.ts`, `resume-request.ts`, `pilot.ts`, `terminal.ts`, `save-request.ts`, `hook.ts`, `cli.ts`, `correlation.ts`, `agents/connection.ts`, `filter.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **What connects `Security`, `refused`, `recoveryRequired` to the rest of the system?**
  _9 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.059394631639063396 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `validate.ts`, `ref_node_fs`, `dashboard.ts`, `Store`, `hook.ts`, `cli.ts`, `terminal.ts`, `agents/connection.ts`, `filter.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `dashboard.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10153358011634056 - nodes in this community are weakly interconnected._
- **Why does `publish()` connect `ref_node_child_process` to `components.js`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `Store` be split into smaller, more focused modules?**
  _Cohesion score 0.10159817351598173 - nodes in this community are weakly interconnected._