# Graph Report - project-memory  (2026-12-26)

## Corpus Check
- 375 files · ~130,822 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2602 nodes · 8111 edges · 131 communities (102 shown, 29 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 424 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2721b7d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- LessonPair
- ProposalSettings
- LessonChannel
- access.ts
- .main
- refresh.cjs
- Bridge
- digest
- LessonReceipt
- dashboard.ts
- validate_pr_body.cjs
- build-review.sh
- check-discovery.mjs
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- clean
- Dashboard
- validate.ts
- pages.js
- navigation.js
- proposal-protocol.ts
- transitions.js
- desktop-review.ts
- identity.ts
- Dashboard
- cli.ts
- desktop-enrollment.ts
- desktop-resume.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-codex.mjs
- activity.js
- observe.ts
- client-details.js
- setup-capabilities.ts
- Equatable
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- UnassignedReview
- filters.js
- codex/terminal.ts
- DesktopSettings
- learningEpoch
- compatibility.ts
- pilot.ts
- .init
- Foundation
- .verify
- integer
- Activity
- lessons.js
- LessonPanelText
- UnassignedPage
- .fields
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelSurface
- call.ts
- LessonPanelController
- GrokCandidate
- Reader
- conversation
- eligible.ts
- client-setup.mjs
- LessonWorkspace
- inbox.js
- UnassignedExchange
- summaries.ts
- agents/connection.ts
- DesktopEnrollment
- ref_node_child_process
- .permits
- LocalWebView
- publish-refresh.cjs
- Surface
- save-request.ts
- LessonPanelLayout
- Folder
- demo.mjs
- desktop-queue.ts
- .installation
- lesson-worker.ts
- connection-diagnostics.js
- ProposalEnrollment
- detail-html.cjs
- Problem
- validate_wiki_pr_body.cjs
- compile-styles.mjs
- Panel
- LessonPanelButton
- connection-status.ts
- remembered.js
- Selection
- components.js
- AppKit
- projects.js
- segments.js
- LessonMeasurement
- lesson-section.js
- attempt.ts
- codex/progress.ts
- lesson-directory.js
- WindowProjects
- progress
- discover
- lessons/recall.ts
- matches.ts
- matrix.js
- .read
- desktopPilot
- State
- ref_node_path
- Action
- ref_node_crypto
- Capacity
- DesktopEnrollment.Action

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 83 edges
3. `digest()` - 81 edges
4. `learningEpoch()` - 64 edges
5. `access()` - 58 edges
6. `LessonPanelInput` - 52 edges
7. `read()` - 51 edges
8. `fields()` - 48 edges
9. `policy()` - 46 edges
10. `Identity` - 38 edges

## Surprising Connections (you probably didn't know these)
- `verify()` --indirect_call--> `group()`  [INFERRED]
  server/projects/confirmed-writers.ts → scripts/mac/dashboard/Web/components.js
- `apply()` --indirect_call--> `stamp()`  [INFERRED]
  server/projects/desktop-enrollment.ts → scripts/mac/dashboard/connection-sample.mjs
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `transaction()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (131 total, 29 thin omitted)

### Community 0 - "LessonPair"
Cohesion: 0.14
Nodes (4): LessonPair, .valid, LessonPairs, RememberedLessons

### Community 1 - "ProposalSettings"
Cohesion: 0.11
Nodes (7): ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.18
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.21
Nodes (28): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+20 more)

### Community 4 - ".main"
Cohesion: 0.06
Nodes (12): GrokApplication, OpenDashboard, Request, GrokPrompt, LessonPeer, Mode, confirmation, desktop (+4 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "Bridge"
Cohesion: 0.12
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 7 - "digest"
Cohesion: 0.05
Nodes (121): lessonInspection(), inspect(), projectPage(), panelChoice(), PanelItem, lessonSelection(), failures, reviewOnMac() (+113 more)

### Community 8 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 9 - "dashboard.ts"
Cohesion: 0.15
Nodes (29): reasons, fields(), slug(), clientActivity(), display(), projectRecords(), eligible, searchTerms() (+21 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.11
Nodes (49): currentContributors(), setLearning(), approve(), changeEnrollment(), manageWriters(), publish(), membershipView(), missingDestination() (+41 more)

### Community 14 - "UnassignedView"
Cohesion: 0.10
Nodes (10): DraftRows, .isFlipped, Focus, back, next, previous, refresh, UnassignedView (+2 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "clean"
Cohesion: 0.24
Nodes (18): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, readBaseline() (+10 more)

### Community 19 - "validate.ts"
Cohesion: 0.11
Nodes (22): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+14 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (55): draftSchema, testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read() (+47 more)

### Community 23 - "transitions.js"
Cohesion: 0.60
Nodes (4): canMove(), reduced, showMotion(), stopMotion()

### Community 24 - "desktop-review.ts"
Cohesion: 0.16
Nodes (26): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+18 more)

### Community 25 - "identity.ts"
Cohesion: 0.11
Nodes (54): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+46 more)

### Community 27 - "cli.ts"
Cohesion: 0.07
Nodes (39): claude, isReview(), draftReminder(), reminderOption(), codex, args, autoSettings(), configuration() (+31 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.19
Nodes (31): connectDesktop(), pin(), capacity(), desktopPage(), projection(), snapshot(), fingerprint(), stage() (+23 more)

### Community 29 - "desktop-resume.ts"
Cohesion: 0.15
Nodes (13): choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), Action, desktopReview(), resumeSaved() (+5 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-codex.mjs"
Cohesion: 0.16
Nodes (17): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), supported (+9 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+3 more)

### Community 36 - "observe.ts"
Cohesion: 0.20
Nodes (15): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+7 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "setup-capabilities.ts"
Cohesion: 0.11
Nodes (21): destination, flat, grouped, note, properties, replacement, saveTools, text (+13 more)

### Community 39 - "Equatable"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.12
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 46 - "codex/terminal.ts"
Cohesion: 0.21
Nodes (15): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), approved() (+7 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.16
Nodes (4): DesktopSettings, .active, .visible, DesktopSettingsView

### Community 48 - "learningEpoch"
Cohesion: 0.13
Nodes (41): confirmSubmission(), snapshot(), SubmissionPreview, Candidate, candidates(), connectInventoryRecall(), inspect(), Selection (+33 more)

### Community 49 - "compatibility.ts"
Cohesion: 0.29
Nodes (12): catalog(), supportedLayouts(), draftVariants(), initializeDiscovery(), enableLocalDrafts(), initializeDrafts(), initializeLearning(), hasProvenance() (+4 more)

### Community 50 - "pilot.ts"
Cohesion: 0.17
Nodes (22): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+14 more)

### Community 52 - "Foundation"
Cohesion: 0.18
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - ".verify"
Cohesion: 0.27
Nodes (3): LessonCountReader, Selection, .countLocations

### Community 54 - "integer"
Cohesion: 0.17
Nodes (4): Lessons, flag(), integer(), Reply

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.07
Nodes (7): LessonPanelPath, LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "UnassignedPage"
Cohesion: 0.26
Nodes (3): Item, UnassignedPage, .caution

### Community 59 - ".fields"
Cohesion: 0.15
Nodes (4): GrokConfirmation, GrokPreview, .values, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.07
Nodes (23): .hasChanges, .guidance, .policy, Correction, check, distinct, fix, .index (+15 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (8): LessonPanelLayout, LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "call.ts"
Cohesion: 0.35
Nodes (12): lessonCall(), run(), attemptKey(), recordCandidate(), recordProof(), Source, source(), observation() (+4 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.10
Nodes (4): LessonPanelController, .editors, .remaining, LessonPanelActions

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "conversation"
Cohesion: 0.27
Nodes (12): title(), catalog(), choices(), conversation(), call(), close(), context(), observe() (+4 more)

### Community 72 - "eligible.ts"
Cohesion: 0.31
Nodes (11): Card, eligible(), Project, Proposal, withSource(), approveShare(), decision(), invalidate() (+3 more)

### Community 73 - "client-setup.mjs"
Cohesion: 0.40
Nodes (8): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged()

### Community 75 - "inbox.js"
Cohesion: 0.16
Nodes (13): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonHeader(), lessonPane(), lessons(), lessonWelcome() (+5 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "summaries.ts"
Cohesion: 0.23
Nodes (14): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries(), prose() (+6 more)

### Community 78 - "agents/connection.ts"
Cohesion: 0.11
Nodes (32): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+24 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.22
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "ref_node_child_process"
Cohesion: 0.16
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "save-request.ts"
Cohesion: 0.19
Nodes (14): address(), saveProposal(), Address, Attempt, Frame, reply(), saveRequest(), abort() (+6 more)

### Community 87 - "Folder"
Cohesion: 0.17
Nodes (7): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels

### Community 88 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 89 - "desktop-queue.ts"
Cohesion: 0.23
Nodes (19): verify(), checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity() (+11 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 91 - "lesson-worker.ts"
Cohesion: 0.17
Nodes (17): lessonCommand(), accept(), cancel(), display(), finish(), write(), countOnMac(), authorizedLessonHost() (+9 more)

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 94 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 95 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 98 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 99 - "LessonPanelButton"
Cohesion: 0.16
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 100 - "connection-status.ts"
Cohesion: 0.40
Nodes (5): authority(), connectionStatus(), Evidence, Grant, Observation

### Community 101 - "remembered.js"
Cohesion: 0.60
Nodes (3): pairValues(), refreshRemembered(), rememberedTable()

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 105 - "AppKit"
Cohesion: 0.09
Nodes (5): AppKit, LocalAssets, Launch, render(), WebKit

### Community 106 - "projects.js"
Cohesion: 0.27
Nodes (12): comparison(), digits, eventKinds, eventLabels, folderName(), mix(), namedRows(), number() (+4 more)

### Community 109 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 111 - "attempt.ts"
Cohesion: 0.13
Nodes (19): Link, attempt(), close(), finish(), method(), Notice, Probe, Sample (+11 more)

### Community 112 - "codex/progress.ts"
Cohesion: 0.14
Nodes (18): empty, progressTools, receipt, text, desktopSignal(), signal, observationSchema, signalSchema (+10 more)

### Community 113 - "lesson-directory.js"
Cohesion: 0.50
Nodes (3): directoryBody(), readDirectory(), showLessonTotals()

### Community 114 - "WindowProjects"
Cohesion: 0.17
Nodes (3): CaptureOverview, .entry, WindowProjects

### Community 115 - "progress"
Cohesion: 0.70
Nodes (5): progress(), close(), fresh(), live(), request()

### Community 117 - "discover"
Cohesion: 0.47
Nodes (4): discover(), receive(), send(), matches()

### Community 118 - "lessons/recall.ts"
Cohesion: 0.31
Nodes (11): localHints(), recall(), retained(), Selection, readShare(), guidance(), signal(), snapshot() (+3 more)

### Community 119 - "matches.ts"
Cohesion: 0.25
Nodes (10): compare(), origin(), Earlier, matches(), Rule, ruleIdentity(), Target, descriptions (+2 more)

### Community 120 - "matrix.js"
Cohesion: 0.43
Nodes (5): age(), matrix(), observation(), sourceHeading(), sourcesOnFile

### Community 123 - "desktopPilot"
Cohesion: 0.39
Nodes (6): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation()

### Community 126 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 127 - "ref_node_path"
Cohesion: 0.09
Nodes (37): verify(), visit(), skill, isolatedHome(), defaultHome(), owned(), storage(), verify() (+29 more)

### Community 128 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

### Community 129 - "ref_node_crypto"
Cohesion: 0.13
Nodes (22): approvalDirectory(), configurationIdentity(), fingerprint(), parent(), version(), confirmGrok(), Action, actions (+14 more)

### Community 131 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 132 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

## Knowledge Gaps
- **122 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+117 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 596 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalSettings`, `LessonReceipt`, `UnassignedExchange`, `UnassignedReview`, `DesktopSettings`, `.request`, `DesktopEnrollment`, `Foundation`, `.verify`, `.read`, `ProposalEnrollment`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _122 weakly-connected nodes found - possible missing edges._
- **Should `LessonPair` be split into smaller, more focused modules?**
  _Cohesion score 0.13548387096774195 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `LessonWorkspace`, `UnassignedExchange`, `LessonMeasurement`, `.init`, `LessonPanelLayout`, `.fields`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10588235294117647 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `.main`, `UnassignedExchange`, `DesktopSettings`, `.request`, `Dashboard`, `Folder`, `.fields`, `ProposalEnrollment`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `.main` be split into smaller, more focused modules?**
  _Cohesion score 0.05706760316066725 - nodes in this community are weakly interconnected._