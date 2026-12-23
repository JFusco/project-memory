# Graph Report - project-memory  (2026-12-23)

## Corpus Check
- 266 files · ~84,592 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 1749 nodes · 5140 edges · 86 communities (66 shown, 20 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 227 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39ab67ff`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- ProposalSettings
- LessonChannel
- bind.ts
- Folder
- refresh.cjs
- filter.ts
- saveRequest
- ref_node_child_process
- Panel
- validate_pr_body.cjs
- build-review.sh
- eligible.ts
- ref_node_fs
- validate_wiki_pr_body.cjs
- add-client.js
- mcp/serve.ts
- identity.ts
- Dashboard
- digest
- pages.js
- navigation.js
- demo.mjs
- transitions.js
- AppKit
- LocalWebView
- Dashboard
- contract.ts
- pip.js
- ProposalClient
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- ask/review.ts
- client-details.js
- cli.ts
- SignedInstallation
- pilot.ts
- install-dashboard.sh
- FileIdentity
- validTurn
- filters.js
- desktop-resume.ts
- save-request.ts
- publish-refresh.cjs
- verify.ts
- .exchange
- components.js
- Foundation
- ProposalSettingsView
- Bridge
- ProposalSeal
- lessons.js
- LessonPanelText
- LessonWorkspace
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelButton
- identity
- LessonPanelController
- LessonPanelSurface
- access.ts
- .permitted
- dashboard.ts
- proposal-protocol.ts
- LessonPanelColors
- inbox.js
- recall.ts
- attempt.ts
- check-codex.mjs
- LessonLocation
- .init
- .permits
- lessons/source.ts
- open
- detail-html.cjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 78 edges
2. `Store` - 66 edges
3. `digest()` - 53 edges
4. `access()` - 47 edges
5. `learningEpoch()` - 41 edges
6. `policy()` - 40 edges
7. `fields()` - 35 edges
8. `Identity` - 33 edges
9. `LessonPanelText` - 30 edges
10. `run()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `transaction()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (86 total, 20 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.17
Nodes (21): lessonCall(), run(), recordCandidate(), skipped, observationSchema, signalSchema, source(), ajv (+13 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.19
Nodes (4): ProposalSettings, .live, .report, .agents

### Community 2 - "LessonChannel"
Cohesion: 0.18
Nodes (3): LessonChannel, .current, ProposalEnrollment

### Community 3 - "bind.ts"
Cohesion: 0.26
Nodes (21): checkpoint(), details(), correct(), claim(), current(), resume(), save(), saveFor() (+13 more)

### Community 4 - "Folder"
Cohesion: 0.11
Nodes (13): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+5 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.24
Nodes (13): writeDetailHtml(), changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync } (+5 more)

### Community 6 - "filter.ts"
Cohesion: 0.52
Nodes (4): clean(), hasCredentialAssignment(), lessonText(), configure()

### Community 7 - "saveRequest"
Cohesion: 0.27
Nodes (9): address(), reply(), saveRequest(), abort(), close(), consume(), prepare(), request() (+1 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.16
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "eligible.ts"
Cohesion: 0.23
Nodes (15): reader(), recordProof(), Card, eligible(), Project, Proposal, withSource(), approveShare() (+7 more)

### Community 13 - "ref_node_fs"
Cohesion: 0.06
Nodes (80): verify(), visit(), skill, input, web, exchange(), proposalExchange(), proposalSubmission() (+72 more)

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "mcp/serve.ts"
Cohesion: 0.18
Nodes (11): desktopSignal(), signal, manual(), respond(), serve(), chatTools, discoveryTools, manualTools (+3 more)

### Community 17 - "identity.ts"
Cohesion: 0.30
Nodes (14): approve(), evidence(), note(), section(), sections, readBaseline(), pending(), refresh() (+6 more)

### Community 19 - "digest"
Cohesion: 0.06
Nodes (91): panelChoice(), PanelItem, fingerprint(), lessonSelection(), failures, reviewOnMac(), lessonChanges(), time() (+83 more)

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
Cohesion: 0.14
Nodes (3): AppKit, render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.12
Nodes (4): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView

### Community 27 - "contract.ts"
Cohesion: 0.16
Nodes (14): Field, guidanceSchema, narrative, Observation, Receipt, receiptSchema, Shape, Signal (+6 more)

### Community 28 - "pip.js"
Cohesion: 0.40
Nodes (4): fitPip(), opts, pal, place()

### Community 29 - "ProposalClient"
Cohesion: 0.18
Nodes (5): .value, ProposalAncestry, ProposalClient, .checkout, ProposalExchange

### Community 30 - "clients.js"
Cohesion: 0.50
Nodes (3): clientName(), clients, connections()

### Community 34 - "check-grok.mjs"
Cohesion: 0.19
Nodes (12): environment(), sample(), check(), supported(), check(), checkGrok(), healthy(), output() (+4 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "ask/review.ts"
Cohesion: 0.25
Nodes (13): ask(), Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved(), comparison() (+5 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "cli.ts"
Cohesion: 0.09
Nodes (31): claude, codex, args, autoSettings(), baselineConfig(), configuration(), file, settings() (+23 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.07
Nodes (14): CodexDesktopInstallation, CursorInstallation, Surface, editor, grokBuild, Kind, directory, executable (+6 more)

### Community 40 - "pilot.ts"
Cohesion: 0.20
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+3 more)

### Community 42 - "FileIdentity"
Cohesion: 0.13
Nodes (5): FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "validTurn"
Cohesion: 0.17
Nodes (20): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+12 more)

### Community 46 - "desktop-resume.ts"
Cohesion: 0.13
Nodes (16): demo, choice(), macPanel(), reviewPanel(), windowPath, Panel, desktopHost(), desktopReview() (+8 more)

### Community 47 - "save-request.ts"
Cohesion: 0.16
Nodes (15): destination, flat, grouped, note, properties, replacement, saveProposal(), saveTools (+7 more)

### Community 48 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 49 - "verify.ts"
Cohesion: 0.24
Nodes (12): attemptKey(), compare(), bucket(), counters(), Grade, Sequence, series, tally() (+4 more)

### Community 50 - ".exchange"
Cohesion: 0.14
Nodes (3): LessonReceipt, .waiting, LessonReview

### Community 51 - "components.js"
Cohesion: 0.20
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 52 - "Foundation"
Cohesion: 0.22
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "ProposalSettingsView"
Cohesion: 0.23
Nodes (4): ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (10): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+2 more)

### Community 55 - "ProposalSeal"
Cohesion: 0.26
Nodes (3): hex(), ProposalImage, ProposalSeal

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.08
Nodes (7): .values, LessonPanelPath, LessonPanelField, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.12
Nodes (15): Correction, check, distinct, fix, .index, .message, problem, substantive (+7 more)

### Community 66 - "LessonPanelButton"
Cohesion: 0.20
Nodes (4): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds

### Community 67 - "identity"
Cohesion: 0.07
Nodes (77): stamp(), registration(), Peer, Submission, terminal(), approved(), Approval, connect() (+69 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.11
Nodes (5): LessonPanelController, .editors, .remaining, LessonPanelActions, LessonPanelLayout

### Community 69 - "LessonPanelSurface"
Cohesion: 0.10
Nodes (6): LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 70 - "access.ts"
Cohesion: 0.14
Nodes (23): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+15 more)

### Community 72 - "dashboard.ts"
Cohesion: 0.17
Nodes (24): viewBaseline(), fields(), slug(), disable(), localDay(), clientActivity(), display(), projectRecords() (+16 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (47): lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost(), accept() (+39 more)

### Community 74 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 75 - "inbox.js"
Cohesion: 0.18
Nodes (9): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessons(), problemPreview(), lessonOutcomes, lessonRead() (+1 more)

### Community 76 - "recall.ts"
Cohesion: 0.35
Nodes (9): matches(), localHints(), recall(), retained(), Selection, readShare(), query, signal() (+1 more)

### Community 77 - "attempt.ts"
Cohesion: 0.19
Nodes (11): Guidance, attempt(), close(), finish(), method(), Notice, Probe, Sample (+3 more)

### Community 78 - "check-codex.mjs"
Cohesion: 0.33
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 82 - "lessons/source.ts"
Cohesion: 0.57
Nodes (5): Source, advance(), extended(), Selection, selection()

### Community 83 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 84 - "detail-html.cjs"
Cohesion: 0.38
Nodes (4): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), createDetailIndex()

## Knowledge Gaps
- **52 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+47 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 395 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Foundation` connect `Foundation` to `LessonChannel`, `Folder`, `SignedInstallation`, `.init`, `.exchange`, `Bridge`, `LessonPanelInput`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _52 weakly-connected nodes found - possible missing edges._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelController`, `LessonPanelSurface`, `ProposalSettingsView`, `LessonWorkspace`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `ref_node_fs` be split into smaller, more focused modules?**
  _Cohesion score 0.05662805662805663 - nodes in this community are weakly interconnected._
- **Why does `LessonChannel` connect `LessonChannel` to `ProposalSettings`, `.exchange`, `Foundation`, `ProposalSeal`, `LessonWorkspace`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `Dashboard` be split into smaller, more focused modules?**
  _Cohesion score 0.1323529411764706 - nodes in this community are weakly interconnected._