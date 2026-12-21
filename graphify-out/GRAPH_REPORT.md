# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 179 files · ~46,350 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .command 2, .plist 1)

## Summary
- 941 nodes · 2838 edges · 42 communities (29 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b3575ea0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- ref_node_fs
- agents/connection.ts
- access.ts
- Selection
- publish-refresh.cjs
- ask/review.ts
- save-request.ts
- ref_node_child_process
- Panel
- validate_pr_body.cjs
- build-review.sh
- Bridge
- agents/manual.ts
- validate_wiki_pr_body.cjs
- add-client.js
- grants.ts
- viewer/activity.ts
- Dashboard
- connection-sample.mjs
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
- ref_node_path
- activity.js
- check-codex.mjs
- client-details.js
- storage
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
- `receive()` --indirect_call--> `present()`  [INFERRED]
  scripts/mac/dashboard/codex-discovery.mjs → server/agents/cursor/reply.ts
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/check-codex.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/check-codex.mjs
- `transaction()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/check-codex.mjs
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js

## Import Cycles
- None detected.

## Communities (42 total, 13 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.05
Nodes (86): normalize(), lessonCall(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+78 more)

### Community 1 - "ref_node_fs"
Cohesion: 0.19
Nodes (6): all, changes, sha, skill, serveViewer(), recover()

### Community 2 - "agents/connection.ts"
Cohesion: 0.09
Nodes (58): stamp(), Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect() (+50 more)

### Community 3 - "access.ts"
Cohesion: 0.07
Nodes (87): claude, codex, args, autoSettings(), baselineConfig(), configuration(), file, settings() (+79 more)

### Community 4 - "Selection"
Cohesion: 0.06
Nodes (17): Darwin, Foundation, Folder, .current, Refusal, invalid, Selection, .labels (+9 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (34): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+26 more)

### Community 6 - "ask/review.ts"
Cohesion: 0.09
Nodes (32): demo, choice(), macPanel(), reviewPanel(), windowPath, ask(), Panel, Show (+24 more)

### Community 7 - "save-request.ts"
Cohesion: 0.05
Nodes (60): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+52 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.23
Nodes (5): foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "Panel"
Cohesion: 0.39
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "Bridge"
Cohesion: 0.07
Nodes (7): Activity, Bridge, Reader, .stopped, flag(), integer(), Reply

### Community 13 - "agents/manual.ts"
Cohesion: 0.32
Nodes (6): manual(), serve(), isolatedHome(), defaultHome(), dashboardRequest(), operations

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "grants.ts"
Cohesion: 0.13
Nodes (29): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+21 more)

### Community 17 - "viewer/activity.ts"
Cohesion: 0.10
Nodes (29): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+21 more)

### Community 19 - "connection-sample.mjs"
Cohesion: 0.31
Nodes (6): environment(), sample(), check(), supported(), restrictedServer(), sample()

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.29
Nodes (11): failed(), labels, menu(), picker(), post(), query(), render(), screenRoot (+3 more)

### Community 22 - "demo.mjs"
Cohesion: 0.18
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

### Community 36 - "check-codex.mjs"
Cohesion: 0.29
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 37 - "client-details.js"
Cohesion: 0.60
Nodes (5): availability, claudeCheck(), clientDetails(), codexCheck(), terminalCommand()

### Community 38 - "storage"
Cohesion: 0.71
Nodes (6): owned(), storage(), checkSidecars(), stat(), storeFile(), verify()

## Knowledge Gaps
- **9 isolated node(s):** `Security`, `refused`, `recoveryRequired`, `LC_ALL`, `.contents` (+4 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 220 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `access.ts` to `validate.ts`, `agents/connection.ts`, `ask/review.ts`, `save-request.ts`, `grants.ts`, `viewer/activity.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `Security`, `refused`, `recoveryRequired` to the rest of the system?**
  _9 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052781289506953225 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `agents/connection.ts` to `validate.ts`, `access.ts`, `storage`, `grants.ts`, `viewer/activity.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08998435054773082 - nodes in this community are weakly interconnected._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07012795275590551 - nodes in this community are weakly interconnected._
- **Should `Selection` be split into smaller, more focused modules?**
  _Cohesion score 0.05989110707803993 - nodes in this community are weakly interconnected._