# Graph Report - project-memory  (2026-12-24)

## Corpus Check
- 322 files · ~109,811 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2217 nodes · 6805 edges · 101 communities (76 shown, 25 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 341 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `baf4df40`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- ProposalSettings
- LessonChannel
- access.ts
- Folder
- publish-refresh.cjs
- compatibility.ts
- lessons/source.ts
- ref_node_child_process
- attempt.ts
- validate_pr_body.cjs
- build-review.sh
- inbox/provenance.ts
- proposal-registry.ts
- LessonWorkspace
- add-client.js
- codex/terminal.ts
- fields
- Dashboard
- contract.ts
- pages.js
- navigation.js
- desktop-queue.ts
- transitions.js
- AppKit
- LocalWebView
- Dashboard
- eligible.ts
- lesson-transaction.ts
- compile-styles.mjs
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- identity.ts
- client-details.js
- storage
- SignedInstallation
- integer
- install-dashboard.sh
- .directory
- validTurn
- filters.js
- resume-request.ts
- DesktopSettings
- LessonLocation
- demo.mjs
- LessonReceipt
- .init
- Foundation
- lesson-worker.ts
- Bridge
- pilot.ts
- lessons.js
- LessonPanelText
- capture/activity.ts
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelLayout
- sessions/connection.ts
- LessonPanelController
- saveRequest
- agents/connection.ts
- .installation
- ref_node_fs
- proposal-protocol.ts
- conversation
- inbox.js
- desktopTitles
- hook.ts
- draft.ts
- DesktopEnrollment
- digest
- .permits
- learningEpoch
- open
- Surface
- cli.ts
- policy
- lessons/recall.ts
- Activity
- UnassignedPage
- CodexDesktopInstallation
- Reader
- check-codex.mjs
- .validItem
- validate_wiki_pr_body.cjs
- segments.js

## God Nodes (most connected - your core abstractions)
1. `identity()` - 79 edges
2. `digest()` - 76 edges
3. `Store` - 74 edges
4. `learningEpoch()` - 51 edges
5. `access()` - 47 edges
6. `policy()` - 44 edges
7. `LessonPanelInput` - 42 edges
8. `fields()` - 39 edges
9. `read()` - 37 edges
10. `Identity` - 35 edges

## Surprising Connections (you probably didn't know these)
- `verify()` --indirect_call--> `group()`  [INFERRED]
  server/projects/confirmed-writers.ts → scripts/mac/dashboard/Web/components.js
- `apply()` --indirect_call--> `stamp()`  [INFERRED]
  server/projects/desktop-enrollment.ts → scripts/mac/dashboard/connection-sample.mjs
- `.values` --references--> `LessonPanelText`  [INFERRED]
  scripts/mac/dashboard/Native/LessonPanel.swift → scripts/mac/dashboard/Native/LessonPanelText.swift
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (101 total, 25 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.16
Nodes (16): DraftProposal, Receipt, retainedReports, retainedWhere, lessonSummaries(), prose(), timestamp(), compile() (+8 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.09
Nodes (9): ProposalEnrollment, ProposalSettings, .live, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView (+1 more)

### Community 2 - "LessonChannel"
Cohesion: 0.10
Nodes (9): .choice, Enrollment, desktop, proposals, LessonChannel, .current, Selection, .draftDestination (+1 more)

### Community 3 - "access.ts"
Cohesion: 0.25
Nodes (23): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+15 more)

### Community 4 - "Folder"
Cohesion: 0.11
Nodes (13): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+5 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (35): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+27 more)

### Community 6 - "compatibility.ts"
Cohesion: 0.29
Nodes (12): setLearning(), catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), hasLearning(), initializeLearning(), ensureSkipCounts() (+4 more)

### Community 7 - "lessons/source.ts"
Cohesion: 0.28
Nodes (16): lessonCall(), run(), attemptKey(), recordCandidate(), compare(), reader(), ruleIdentity(), Source (+8 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.17
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "attempt.ts"
Cohesion: 0.13
Nodes (18): Guidance, attempt(), close(), finish(), method(), Notice, Probe, Sample (+10 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "inbox/provenance.ts"
Cohesion: 0.09
Nodes (43): lessonInspection(), inspect(), projectPage(), panelChoice(), lessonSelection(), failures, reviewOnMac(), Correction (+35 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.10
Nodes (52): Action, actions, exchange(), proposalExchange(), proposalSession(), assertion(), execute(), connectWriter() (+44 more)

### Community 14 - "LessonWorkspace"
Cohesion: 0.06
Nodes (13): LessonWorkspace, UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next (+5 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "codex/terminal.ts"
Cohesion: 0.14
Nodes (20): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), desktopSignal() (+12 more)

### Community 17 - "fields"
Cohesion: 0.20
Nodes (22): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+14 more)

### Community 19 - "contract.ts"
Cohesion: 0.15
Nodes (15): Field, guidanceSchema, narrative, Observation, observationSchema, receiptSchema, Shape, Signal (+7 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "desktop-queue.ts"
Cohesion: 0.16
Nodes (37): Decision, connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate() (+29 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.08
Nodes (7): AppKit, LocalAssets, Panel, reviewText(), show(), render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 27 - "eligible.ts"
Cohesion: 0.23
Nodes (16): recordProof(), Card, eligible(), Project, Proposal, withSource(), readShare(), approveShare() (+8 more)

### Community 28 - "lesson-transaction.ts"
Cohesion: 0.23
Nodes (16): checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, localPair(), publish(), queueFile() (+8 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.19
Nodes (12): environment(), sample(), check(), supported(), check(), checkGrok(), healthy(), output() (+4 more)

### Community 35 - "activity.js"
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "identity.ts"
Cohesion: 0.09
Nodes (36): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), desktopHost() (+28 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "storage"
Cohesion: 0.32
Nodes (15): owned(), storage(), checkSidecars(), stat(), storeFile(), verify(), checkLessonJournals(), checkReference() (+7 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.15
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "integer"
Cohesion: 0.30
Nodes (3): flag(), integer(), Reply

### Community 42 - ".directory"
Cohesion: 0.15
Nodes (4): Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "validTurn"
Cohesion: 0.27
Nodes (14): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+6 more)

### Community 46 - "resume-request.ts"
Cohesion: 0.13
Nodes (15): demo, examples, Pick, resumeDemo(), Frame, inputSchema, resumeRequest(), fresh() (+7 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.11
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "LessonLocation"
Cohesion: 0.35
Nodes (3): Installed, LessonLocation, FileIdentity

### Community 49 - "demo.mjs"
Cohesion: 0.18
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 50 - "LessonReceipt"
Cohesion: 0.08
Nodes (11): .selection, DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy (+3 more)

### Community 52 - "Foundation"
Cohesion: 0.14
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "lesson-worker.ts"
Cohesion: 0.16
Nodes (17): lessonCommand(), accept(), cancel(), display(), finish(), write(), PanelItem, authorizedLessonHost() (+9 more)

### Community 54 - "Bridge"
Cohesion: 0.15
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 55 - "pilot.ts"
Cohesion: 0.20
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+3 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.05
Nodes (19): LessonPanelPath, LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error (+11 more)

### Community 58 - "capture/activity.ts"
Cohesion: 0.16
Nodes (16): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+8 more)

### Community 59 - ".relay"
Cohesion: 0.09
Nodes (8): LessonPeer, Launch, Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.09
Nodes (21): Correction, check, distinct, fix, .index, .message, problem, substantive (+13 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelLayout"
Cohesion: 0.05
Nodes (12): .editors, LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds, LessonPanelLayout, LessonPanelSurface, .headingY (+4 more)

### Community 67 - "sessions/connection.ts"
Cohesion: 0.14
Nodes (34): phases, owner(), resumeFor(), title(), autosave(), Binding, catalog(), choices() (+26 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.08
Nodes (5): LessonPanelController, .hasChanges, .remaining, .values, LessonPanelActions

### Community 69 - "saveRequest"
Cohesion: 0.33
Nodes (8): address(), reply(), saveRequest(), abort(), close(), consume(), prepare(), request()

### Community 70 - "agents/connection.ts"
Cohesion: 0.22
Nodes (15): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+7 more)

### Community 72 - "ref_node_fs"
Cohesion: 0.16
Nodes (9): verify(), visit(), skill, approvalDirectory(), defaultHome(), dashboardRequest(), operations, serveViewer() (+1 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (55): draftSchema, testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read() (+47 more)

### Community 74 - "conversation"
Cohesion: 0.54
Nodes (8): stamp(), matches(), conversation(), call(), close(), context(), observe(), transaction()

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "desktopTitles"
Cohesion: 0.53
Nodes (6): desktopTitles(), approved(), timely(), keyOf(), matches(), present()

### Community 77 - "hook.ts"
Cohesion: 0.13
Nodes (15): claude, draftReminder(), reminderOption(), codex, args, autoSettings(), configuration(), file (+7 more)

### Community 78 - "draft.ts"
Cohesion: 0.11
Nodes (32): decision(), Display, Host, Offer, Selection, DraftScope, formats, lessonDraft() (+24 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.05
Nodes (42): Action, enable, requalify, reset, revoke, Capacity, available, combined (+34 more)

### Community 80 - "digest"
Cohesion: 0.20
Nodes (22): reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar(), desktopSavePair(), inspectDesktop() (+14 more)

### Community 82 - "learningEpoch"
Cohesion: 0.13
Nodes (44): fresh(), LessonDraft, inboxFull(), storedCard(), dismissGroup(), dismissProposal(), completeGroup(), consumeCopies() (+36 more)

### Community 83 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.12
Nodes (27): choice(), macPanel(), reviewPanel(), windowPath, desktopReview(), launcher(), terminal(), terminalBaseline() (+19 more)

### Community 86 - "policy"
Cohesion: 0.10
Nodes (39): approved(), reasons, lessonChanges(), time(), slug(), disable(), clearGrants(), key() (+31 more)

### Community 87 - "lessons/recall.ts"
Cohesion: 0.60
Nodes (5): localHints(), recall(), retained(), Selection, ancestor()

### Community 89 - "UnassignedPage"
Cohesion: 0.19
Nodes (4): .value, Item, UnassignedPage, .caution

### Community 94 - "check-codex.mjs"
Cohesion: 0.33
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

## Knowledge Gaps
- **115 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+110 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 511 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalSettings`, `SignedInstallation`, `LessonWorkspace`, `DesktopSettings`, `DesktopEnrollment`, `LessonReceipt`, `Foundation`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _115 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.09393939393939393 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelLayout`, `LessonChannel`, `LessonPanelController`, `DesktopEnrollment`, `Foundation`, `AppKit`, `UnassignedPage`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.09615384615384616 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelController` connect `LessonPanelController` to `LessonPanelLayout`, `LessonWorkspace`, `DesktopEnrollment`, `AppKit`, `LessonPanelText`, `LessonPanelInput`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._