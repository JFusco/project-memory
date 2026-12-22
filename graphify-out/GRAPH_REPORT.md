# Graph Report - project-memory  (2026-12-22)

## Corpus Check
- 208 files · ~56,678 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 1150 nodes · 3529 edges · 63 communities (42 shown, 21 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 105 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d823b49e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- storage
- agents/connection.ts
- identity
- Selection
- publish-refresh.cjs
- cli.ts
- record
- ref_node_child_process
- Panel
- validate_pr_body.cjs
- build-review.sh
- Bridge
- ref_node_fs
- validate_wiki_pr_body.cjs
- add-client.js
- mcp/serve.ts
- filter.ts
- Dashboard
- summaries.ts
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
- conversation
- activity.js
- ask/review.ts
- client-details.js
- hook.ts
- SignedInstallation
- pilot.ts
- install-dashboard.sh
- DashboardExchange
- codex/terminal.ts
- filters.js
- desktop-resume.ts
- save-request.ts
- Surface
- Activity
- resume-request.ts
- CodexDesktopInstallation
- Foundation
- Reader
- integer
- FileIdentity
- lessons.js
- Problem
- changed.mjs
- installation.js
- loading.js

## God Nodes (most connected - your core abstractions)
1. `identity()` - 78 edges
2. `Store` - 54 edges
3. `access()` - 42 edges
4. `policy()` - 38 edges
5. `digest()` - 37 edges
6. `Identity` - 33 edges
7. `learningEpoch()` - 33 edges
8. `run()` - 28 edges
9. `fields()` - 28 edges
10. `Dashboard` - 27 edges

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

## Communities (63 total, 21 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.06
Nodes (63): Link, lessonCall(), attemptKey(), recordCandidate(), compare(), DraftProposal, draftSchema, Field (+55 more)

### Community 1 - "storage"
Cohesion: 0.33
Nodes (8): owned(), storage(), checkSidecars(), stat(), storeFile(), verify(), serveViewer(), recover()

### Community 2 - "agents/connection.ts"
Cohesion: 0.08
Nodes (55): approved(), open(), begin(), check(), end(), request(), stop(), verify() (+47 more)

### Community 3 - "identity"
Cohesion: 0.09
Nodes (72): observe(), record(), skip(), checkpoint(), details(), correct(), claim(), current() (+64 more)

### Community 4 - "Selection"
Cohesion: 0.18
Nodes (6): Folder, .current, Refusal, invalid, Selection, .labels

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (34): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+26 more)

### Community 6 - "cli.ts"
Cohesion: 0.15
Nodes (18): args, autoSettings(), baselineConfig(), configuration(), file, settings(), clients, manual() (+10 more)

### Community 7 - "record"
Cohesion: 0.29
Nodes (11): record(), address(), request(), saveProposal(), reply(), saveRequest(), abort(), close() (+3 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.18
Nodes (10): foregroundMode(), blockedModes, Host, launcher(), terminal(), terminalBaseline(), codexHost(), excludedModes() (+2 more)

### Community 9 - "Panel"
Cohesion: 0.39
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 13 - "ref_node_fs"
Cohesion: 0.14
Nodes (14): verify(), visit(), skill, isolatedHome(), defaultHome(), dashboardRequest(), operations, Approval (+6 more)

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "mcp/serve.ts"
Cohesion: 0.22
Nodes (10): desktopSignal(), signal, lessonMessage(), respond(), chatTools, discoveryTools, manualTools, string (+2 more)

### Community 17 - "filter.ts"
Cohesion: 0.09
Nodes (48): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+40 more)

### Community 19 - "summaries.ts"
Cohesion: 0.06
Nodes (80): checkoutName(), lessonCheckouts(), DraftScope, formats, lessonDraft(), LessonDraft, plain(), prose (+72 more)

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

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

### Community 34 - "conversation"
Cohesion: 0.09
Nodes (31): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), check() (+23 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "ask/review.ts"
Cohesion: 0.21
Nodes (15): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved() (+7 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "hook.ts"
Cohesion: 0.14
Nodes (17): automated(), claude, correlate(), Correlation, delegated(), missingEvidence, report(), sameChat() (+9 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.20
Nodes (8): Kind, directory, executable, file, Resource, executable, file, SignedInstallation

### Community 40 - "pilot.ts"
Cohesion: 0.24
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, turnId() (+3 more)

### Community 42 - "DashboardExchange"
Cohesion: 0.16
Nodes (4): Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "codex/terminal.ts"
Cohesion: 0.33
Nodes (8): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), learningTools

### Community 46 - "desktop-resume.ts"
Cohesion: 0.16
Nodes (13): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), resumeDemo() (+5 more)

### Community 47 - "save-request.ts"
Cohesion: 0.15
Nodes (12): destination, flat, grouped, note, properties, replacement, saveTools, text (+4 more)

### Community 48 - "Surface"
Cohesion: 0.26
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 50 - "resume-request.ts"
Cohesion: 0.25
Nodes (7): examples, Pick, Frame, inputSchema, resumeRequest(), fresh(), Selection

### Community 52 - "Foundation"
Cohesion: 0.31
Nodes (3): Darwin, Foundation, Security

### Community 54 - "integer"
Cohesion: 0.17
Nodes (4): Lessons, flag(), integer(), Reply

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonResults(), lessons(), lessonSelect()

### Community 58 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 60 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

## Knowledge Gaps
- **17 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `editor`, `grokBuild` (+12 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 256 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `agents/connection.ts`, `conversation`, `ask/review.ts`, `hook.ts`, `record`, `pilot.ts`, `ref_node_child_process`, `cli.ts`, `codex/terminal.ts`, `ref_node_fs`, `desktop-resume.ts`, `save-request.ts`, `filter.ts`, `summaries.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _17 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06111111111111111 - nodes in this community are weakly interconnected._
- **Why does `Bridge` connect `Bridge` to `Selection`, `Activity`, `Dashboard`, `AppKit`, `LocalAssets`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08182349503214495 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `agents/connection.ts` to `validate.ts`, `storage`, `conversation`, `identity`, `hook.ts`, `cli.ts`, `ref_node_child_process`, `filter.ts`, `summaries.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.08709827666511412 - nodes in this community are weakly interconnected._