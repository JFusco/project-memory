# Graph Report - project-memory  (2026-12-23)

## Corpus Check
- 236 files · ~70,147 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 1474 nodes · 4333 edges · 85 communities (59 shown, 26 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 167 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6c7ad66f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- storeFile
- agents/connection.ts
- Store
- Selection
- publish-refresh.cjs
- cli.ts
- save-request.ts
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
- digest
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
- ask/review.ts
- client-details.js
- identity
- SignedInstallation
- pilot.ts
- install-dashboard.sh
- .directory
- codex/terminal.ts
- filters.js
- desktop-resume.ts
- save-proposal.ts
- Surface
- Activity
- LessonChannel
- CodexDesktopInstallation
- Foundation
- Reader
- integer
- FileIdentity
- lessons.js
- LessonPanelText
- Selection.swift
- access.ts
- changed.mjs
- LessonPanelInput
- installation.js
- loading.js
- LessonPanelButton
- identity.ts
- LessonPanelController
- LessonPanelLayout
- observe.ts
- .permitted
- viewer/activity.ts
- lesson-worker.ts
- LessonPanelColors
- inbox.js
- access
- conversation
- check-codex.mjs
- LessonLocation
- .init
- reply.ts
- grants.ts
- open
- architecture.mjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 79 edges
2. `Store` - 63 edges
3. `digest()` - 48 edges
4. `access()` - 44 edges
5. `policy()` - 38 edges
6. `learningEpoch()` - 37 edges
7. `fields()` - 35 edges
8. `Identity` - 33 edges
9. `LessonPanelText` - 30 edges
10. `run()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `.values` --references--> `LessonPanelText`  [INFERRED]
  scripts/mac/dashboard/Native/LessonPanel.swift → scripts/mac/dashboard/Native/LessonPanelText.swift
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

## Communities (85 total, 26 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.05
Nodes (86): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), DraftProposal, draftSchema (+78 more)

### Community 1 - "storeFile"
Cohesion: 0.80
Nodes (5): owned(), checkSidecars(), stat(), storeFile(), verify()

### Community 2 - "agents/connection.ts"
Cohesion: 0.23
Nodes (14): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+6 more)

### Community 3 - "Store"
Cohesion: 0.21
Nodes (28): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+20 more)

### Community 4 - "Selection"
Cohesion: 0.23
Nodes (4): Folder, .current, Selection, .labels

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (34): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+26 more)

### Community 6 - "cli.ts"
Cohesion: 0.14
Nodes (20): args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminal(), clients (+12 more)

### Community 7 - "save-request.ts"
Cohesion: 0.16
Nodes (22): record(), turnId(), validTurn(), address(), Frame, inputSchema, resumeRequest(), fresh() (+14 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.21
Nodes (6): foregroundMode(), blockedModes, Host, launcher(), codexHost(), excludedModes()

### Community 9 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 13 - "ref_node_fs"
Cohesion: 0.19
Nodes (12): skill, isolatedHome(), defaultHome(), dashboardRequest(), operations, Approval, Baseline, directory() (+4 more)

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "mcp/serve.ts"
Cohesion: 0.24
Nodes (9): desktopSignal(), signal, lessonMessage(), respond(), chatTools, discoveryTools, manualTools, string (+1 more)

### Community 17 - "filter.ts"
Cohesion: 0.23
Nodes (19): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+11 more)

### Community 19 - "digest"
Cohesion: 0.06
Nodes (92): panelChoice(), PanelItem, fingerprint(), lessonSelection(), failures, reviewOnMac(), lessonChanges(), time() (+84 more)

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "demo.mjs"
Cohesion: 0.18
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.22
Nodes (3): AppKit, Launch, WebKit

### Community 28 - "pip.js"
Cohesion: 0.40
Nodes (4): fitPip(), opts, pal, place()

### Community 30 - "clients.js"
Cohesion: 0.50
Nodes (3): clientName(), clients, connections()

### Community 34 - "ref_node_path"
Cohesion: 0.20
Nodes (11): environment(), sample(), check(), supported(), check(), checkGrok(), healthy(), output() (+3 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "ask/review.ts"
Cohesion: 0.18
Nodes (18): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved() (+10 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "identity"
Cohesion: 0.12
Nodes (22): automated(), claude, correlate(), Correlation, delegated(), missingEvidence, report(), sameChat() (+14 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.20
Nodes (8): Kind, directory, executable, file, Resource, executable, file, SignedInstallation

### Community 40 - "pilot.ts"
Cohesion: 0.16
Nodes (13): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+5 more)

### Community 44 - "codex/terminal.ts"
Cohesion: 0.33
Nodes (8): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), learningTools

### Community 46 - "desktop-resume.ts"
Cohesion: 0.13
Nodes (15): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), examples (+7 more)

### Community 47 - "save-proposal.ts"
Cohesion: 0.22
Nodes (8): destination, flat, grouped, note, properties, replacement, text, textLimit

### Community 48 - "Surface"
Cohesion: 0.26
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 50 - "LessonChannel"
Cohesion: 0.08
Nodes (6): LessonChannel, .current, LessonReceipt, .waiting, LessonReview, LessonWorkspace

### Community 52 - "Foundation"
Cohesion: 0.13
Nodes (8): CryptoKit, Darwin, Foundation, InstallationError, recoveryRequired, refused, InstallDashboard, Security

### Community 54 - "integer"
Cohesion: 0.17
Nodes (4): Lessons, flag(), integer(), Reply

### Community 55 - "FileIdentity"
Cohesion: 0.18
Nodes (3): Stamp, FileIdentity, Receipt

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.07
Nodes (9): LessonPanelField, .isFlipped, LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView, .value, LessonPanelText, .undoManager (+1 more)

### Community 58 - "Selection.swift"
Cohesion: 0.29
Nodes (5): Refusal, invalid, Problem, invalid, missing

### Community 59 - "access.ts"
Cohesion: 0.14
Nodes (24): reasons, checkoutName(), lessonCheckouts(), storage(), disable(), automatic(), Policy, policy() (+16 more)

### Community 60 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

### Community 61 - "LessonPanelInput"
Cohesion: 0.12
Nodes (15): Correction, check, distinct, fix, .index, .message, problem, substantive (+7 more)

### Community 66 - "LessonPanelButton"
Cohesion: 0.09
Nodes (6): LessonPanelActions, LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds, LessonPanelPath

### Community 67 - "identity.ts"
Cohesion: 0.26
Nodes (13): Identity, autosave(), Binding, catalog(), choices(), choose(), assign(), Connection (+5 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.14
Nodes (4): LessonPanelController, .editors, .remaining, .values

### Community 70 - "observe.ts"
Cohesion: 0.20
Nodes (15): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+7 more)

### Community 72 - "viewer/activity.ts"
Cohesion: 0.24
Nodes (13): slug(), localDay(), clientActivity(), display(), projectRecords(), eligible, searchTerms(), visible() (+5 more)

### Community 73 - "lesson-worker.ts"
Cohesion: 0.26
Nodes (11): lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost(), accept() (+3 more)

### Community 74 - "LessonPanelColors"
Cohesion: 0.26
Nodes (8): LessonPanelColors, .bright, .error, .field, .inputBorder, .line, .mint, .muted

### Community 75 - "inbox.js"
Cohesion: 0.18
Nodes (9): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessons(), problemPreview(), lessonOutcomes, lessonRead() (+1 more)

### Community 76 - "access"
Cohesion: 0.37
Nodes (15): owner(), key(), requireConnection(), reserve(), retire(), localReview(), available(), close() (+7 more)

### Community 77 - "conversation"
Cohesion: 0.28
Nodes (12): stamp(), attempt(), close(), finish(), method(), forProject(), conversation(), call() (+4 more)

### Community 78 - "check-codex.mjs"
Cohesion: 0.29
Nodes (8): check(), checkCodex(), settings(), discover(), receive(), send(), matches(), offline()

### Community 81 - "reply.ts"
Cohesion: 0.39
Nodes (8): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present()

### Community 82 - "grants.ts"
Cohesion: 0.47
Nodes (8): clearGrants(), key(), permission(), permissionSummary(), Recipient, setPermission(), unresolvedDesktopSelection(), hasDiscoveryLayout()

### Community 83 - "open"
Cohesion: 0.54
Nodes (8): approved(), open(), begin(), check(), end(), request(), stop(), verify()

## Knowledge Gaps
- **38 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `editor`, `grokBuild` (+33 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 339 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `agents/connection.ts`, `Store`, `cli.ts`, `save-request.ts`, `ref_node_fs`, `filter.ts`, `digest`, `ask/review.ts`, `pilot.ts`, `codex/terminal.ts`, `desktop-resume.ts`, `access.ts`, `identity.ts`, `viewer/activity.ts`, `access`, `conversation`, `grants.ts`, `open`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _38 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.051675094816687736 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `Selection.swift`, `CodexDesktopInstallation`, `integer`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06901960784313725 - nodes in this community are weakly interconnected._
- **Why does `Dashboard` connect `Dashboard` to `.choose`, `Bridge`, `LessonChannel`, `AppKit`, `LocalWebView`, `.webView`, `LocalAssets`, `.applicationShouldTerminateAfterLastWindowClosed`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14333333333333334 - nodes in this community are weakly interconnected._