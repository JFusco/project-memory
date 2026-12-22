# Graph Report - project-memory  (2026-12-22)

## Corpus Check
- 197 files · ~53,372 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 1093 nodes · 3272 edges · 66 communities (43 shown, 23 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 103 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `15e0faf5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- viewer/serve.ts
- access
- identity
- Selection
- publish-refresh.cjs
- cli.ts
- saveRequest
- ref_node_child_process
- Panel
- validate_pr_body.cjs
- build-review.sh
- Bridge
- ref_node_fs
- validate_wiki_pr_body.cjs
- add-client.js
- agents/connection.ts
- dashboard.ts
- Dashboard
- summaries.ts
- pages.js
- navigation.js
- ref_node_path
- transitions.js
- AppKit
- LocalWebView
- LocalAssets
- pip.js
- render
- clients.js
- build-dashboard.sh
- check-grok.mjs
- activity.js
- save-request.ts
- client-details.js
- hook.ts
- SignedInstallation
- pilot.ts
- install-dashboard.sh
- Receipt
- codex/terminal.ts
- filters.js
- correlation.ts
- reply.ts
- Surface
- Activity
- resume-request.ts
- CodexDesktopInstallation
- Foundation
- Reader
- .valid
- .validItem
- lessons.js
- monitor.ts
- Problem
- DashboardExchange
- changed.mjs
- Kind
- installation.js
- loading.js

## God Nodes (most connected - your core abstractions)
1. `identity()` - 74 edges
2. `Store` - 52 edges
3. `policy()` - 38 edges
4. `access()` - 38 edges
5. `digest()` - 33 edges
6. `Identity` - 32 edges
7. `run()` - 28 edges
8. `fields()` - 28 edges
9. `Dashboard` - 27 edges
10. `connect()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `receive()` --indirect_call--> `present()`  [INFERRED]
  scripts/mac/dashboard/codex-discovery.mjs → server/agents/cursor/reply.ts
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `transaction()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js

## Import Cycles
- None detected.

## Communities (66 total, 23 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.07
Nodes (38): Field, Guidance, guidanceSchema, narrative, observationSchema, Receipt, receiptSchema, Shape (+30 more)

### Community 1 - "viewer/serve.ts"
Cohesion: 0.33
Nodes (8): owned(), storage(), checkSidecars(), stat(), storeFile(), verify(), serveViewer(), recover()

### Community 2 - "access"
Cohesion: 0.16
Nodes (32): stamp(), connect(), check(), disconnect(), verifySource(), owner(), lessonCall(), run() (+24 more)

### Community 3 - "identity"
Cohesion: 0.08
Nodes (71): baselineContext(), record(), checkpoint(), details(), correct(), claim(), current(), resume() (+63 more)

### Community 4 - "Selection"
Cohesion: 0.18
Nodes (6): Folder, .current, Refusal, invalid, Selection, .labels

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (34): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+26 more)

### Community 6 - "cli.ts"
Cohesion: 0.09
Nodes (34): choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), ReviewConnection, serveResume() (+26 more)

### Community 7 - "saveRequest"
Cohesion: 0.30
Nodes (9): address(), saveProposal(), reply(), saveRequest(), abort(), close(), consume(), prepare() (+1 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.23
Nodes (5): foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "Panel"
Cohesion: 0.39
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 13 - "ref_node_fs"
Cohesion: 0.29
Nodes (6): skill, manualTools, isolatedHome(), defaultHome(), dashboardRequest(), operations

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "agents/connection.ts"
Cohesion: 0.17
Nodes (16): Approval, ended(), inspect(), owners, Peer, Verify, desktopSignal(), signal (+8 more)

### Community 17 - "dashboard.ts"
Cohesion: 0.07
Nodes (59): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, readBaseline() (+51 more)

### Community 19 - "summaries.ts"
Cohesion: 0.09
Nodes (48): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, Card, Project (+40 more)

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "ref_node_path"
Cohesion: 0.12
Nodes (9): verify(), visit(), cli, cwd, env, home, render, root (+1 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.31
Nodes (3): AppKit, Launch, WebKit

### Community 28 - "pip.js"
Cohesion: 0.40
Nodes (4): fitPip(), opts, pal, place()

### Community 30 - "clients.js"
Cohesion: 0.50
Nodes (3): clientName(), clients, connections()

### Community 34 - "check-grok.mjs"
Cohesion: 0.16
Nodes (15): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), check() (+7 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "save-request.ts"
Cohesion: 0.10
Nodes (30): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved() (+22 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "hook.ts"
Cohesion: 0.19
Nodes (10): automated(), claude, codex, cursor, desktop, grok, hook(), normalize() (+2 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.19
Nodes (5): Resource, executable, file, SignedInstallation, Stamp

### Community 40 - "pilot.ts"
Cohesion: 0.13
Nodes (19): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+11 more)

### Community 42 - "Receipt"
Cohesion: 0.20
Nodes (3): FileIdentity, Receipt, verifiedHash()

### Community 44 - "codex/terminal.ts"
Cohesion: 0.24
Nodes (16): dynamicTools(), names, refusal(), registration(), validTurn(), Peer, Submission, terminal() (+8 more)

### Community 46 - "correlation.ts"
Cohesion: 0.33
Nodes (10): correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout(), record() (+2 more)

### Community 47 - "reply.ts"
Cohesion: 0.21
Nodes (12): discover(), receive(), send(), matches(), desktopTitles(), approved(), timely(), Invocation (+4 more)

### Community 48 - "Surface"
Cohesion: 0.26
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 50 - "resume-request.ts"
Cohesion: 0.21
Nodes (10): demo, examples, Pick, resumeDemo(), Frame, inputSchema, resumeRequest(), fresh() (+2 more)

### Community 52 - "Foundation"
Cohesion: 0.31
Nodes (4): Darwin, Foundation, InstallDashboard, Security

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonResults(), lessons(), lessonSelect()

### Community 57 - "monitor.ts"
Cohesion: 0.32
Nodes (7): Approval, Baseline, directory(), monitorScope(), Sample, sampleLessons(), State

### Community 58 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 60 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

### Community 61 - "Kind"
Cohesion: 0.50
Nodes (4): Kind, directory, executable, file

## Knowledge Gaps
- **17 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `editor`, `grokBuild` (+12 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 251 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `access`, `save-request.ts`, `cli.ts`, `saveRequest`, `pilot.ts`, `hook.ts`, `codex/terminal.ts`, `correlation.ts`, `agents/connection.ts`, `dashboard.ts`, `summaries.ts`, `monitor.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _17 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07171717171717172 - nodes in this community are weakly interconnected._
- **Why does `Bridge` connect `Bridge` to `Selection`, `Activity`, `Dashboard`, `AppKit`, `LocalAssets`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.08395802098950525 - nodes in this community are weakly interconnected._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06901960784313725 - nodes in this community are weakly interconnected._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08603145235892692 - nodes in this community are weakly interconnected._