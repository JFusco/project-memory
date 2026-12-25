# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 340 files · ~117,762 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2379 nodes · 7290 edges · 119 communities (94 shown, 25 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 372 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c3166823`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- summaries.ts
- ProposalSettings
- LessonChannel
- access.ts
- Folder
- refresh.cjs
- attempt.ts
- agents/connection.ts
- pilot.ts
- digest
- validate_pr_body.cjs
- build-review.sh
- access
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- baseline/review.ts
- Dashboard
- lessons/source.ts
- pages.js
- navigation.js
- validate.ts
- transitions.js
- AppKit
- viewer/activity.ts
- Dashboard
- check-discovery.mjs
- desktop-review.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- ask/review.ts
- client-details.js
- compile-styles.mjs
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- fields
- filters.js
- .place
- DesktopSettings
- LessonMeasurement
- desktop-resume.ts
- validTurn
- .init
- Foundation
- proposal-command.ts
- Bridge
- LessonPanelActions
- lessons.js
- LessonPanelText
- desktop-recovery.ts
- .fields
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelSurface
- local-review.ts
- LessonPanelController
- GrokCandidate
- Problem
- Correction
- LessonReceipt
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- configuration.ts
- LessonPanelPath
- DesktopEnrollment
- identity.ts
- .permits
- LocalWebView
- ref_node_fs
- Surface
- cli.ts
- read
- open
- NSObject
- ref_node_child_process
- .installation
- LessonPanelLayout
- compatibility.ts
- publish-refresh.cjs
- UnassignedPage
- progress
- validate_wiki_pr_body.cjs
- components.js
- unassigned-review.ts
- LessonPanelButton
- save-proposal.ts
- codex/progress.ts
- ProposalEnrollment
- check-codex.mjs
- lessonCommand
- LocalAssets
- demo.mjs
- segments.js
- desktopPilot
- conversation
- State
- Panel
- detail-html.cjs
- Action
- Capacity
- DesktopEnrollment.Action

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 77 edges
3. `digest()` - 76 edges
4. `access()` - 56 edges
5. `learningEpoch()` - 54 edges
6. `LessonPanelInput` - 49 edges
7. `policy()` - 44 edges
8. `fields()` - 40 edges
9. `read()` - 40 edges
10. `Identity` - 38 edges

## Surprising Connections (you probably didn't know these)
- `verify()` --indirect_call--> `group()`  [INFERRED]
  server/projects/confirmed-writers.ts → scripts/mac/dashboard/Web/components.js
- `apply()` --indirect_call--> `stamp()`  [INFERRED]
  server/projects/desktop-enrollment.ts → scripts/mac/dashboard/connection-sample.mjs
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (119 total, 25 thin omitted)

### Community 0 - "summaries.ts"
Cohesion: 0.18
Nodes (19): recordProof(), retainedReports, retainedWhere, Card, eligible(), Project, Proposal, withSource() (+11 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.11
Nodes (7): ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.16
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.23
Nodes (24): record(), checkpoint(), details(), correct(), claim(), resume(), save(), exact() (+16 more)

### Community 4 - "Folder"
Cohesion: 0.06
Nodes (14): GrokPrompt, LessonPeer, Mode, confirmation, desktop, proposals, recall, ProposalExchange (+6 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "attempt.ts"
Cohesion: 0.13
Nodes (19): Link, attempt(), close(), finish(), method(), Notice, Probe, Sample (+11 more)

### Community 7 - "agents/connection.ts"
Cohesion: 0.10
Nodes (37): Peer, Submission, terminal(), approved(), Approval, connect(), check(), disconnect() (+29 more)

### Community 8 - "pilot.ts"
Cohesion: 0.22
Nodes (15): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+7 more)

### Community 9 - "digest"
Cohesion: 0.05
Nodes (120): lessonInspection(), projectPage(), PanelItem, lessonSelection(), failures, reviewOnMac(), fresh(), lessonChanges() (+112 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "access"
Cohesion: 0.19
Nodes (22): owner(), run(), available(), close(), current(), select(), canCreate(), finish() (+14 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.15
Nodes (28): proposalSender(), authority(), connectionStatus(), Evidence, Grant, Observation, setLearning(), approve() (+20 more)

### Community 14 - "UnassignedView"
Cohesion: 0.09
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "baseline/review.ts"
Cohesion: 0.31
Nodes (14): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+6 more)

### Community 19 - "lessons/source.ts"
Cohesion: 0.15
Nodes (33): current(), saveFor(), lessonCall(), attemptKey(), recordCandidate(), compare(), Signal, origin() (+25 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "validate.ts"
Cohesion: 0.09
Nodes (24): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+16 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.12
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "viewer/activity.ts"
Cohesion: 0.12
Nodes (22): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+14 more)

### Community 27 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 28 - "desktop-review.ts"
Cohesion: 0.14
Nodes (43): desktopDecision(), desktopReview(), Host, Decision, saveUnassigned(), verify(), connectDesktop(), pin() (+35 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.15
Nodes (33): owned(), checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity() (+25 more)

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

### Community 36 - "ask/review.ts"
Cohesion: 0.22
Nodes (16): ask(), draftPanels(), Show, replacement(), savedTime(), taskMenu(), transfer(), resumeSaved() (+8 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "fields"
Cohesion: 0.24
Nodes (17): checkoutName(), lessonCheckouts(), clean(), fields(), hasCredentialAssignment(), slug(), display(), projectRecords() (+9 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.13
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 49 - "desktop-resume.ts"
Cohesion: 0.15
Nodes (12): choice(), macPanel(), reviewPanel(), windowPath, Panel, desktopHost(), Action, ReviewConnection (+4 more)

### Community 50 - "validTurn"
Cohesion: 0.15
Nodes (20): validTurn(), address(), Frame, inputSchema, resumeRequest(), fresh(), request(), Selection (+12 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.18
Nodes (13): approvalDirectory(), authorizedLessonHost(), accept(), live(), present(), { raw, cancelled, deadline, host }, Action, actions (+5 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.09
Nodes (6): LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "desktop-recovery.ts"
Cohesion: 0.24
Nodes (16): desktopOffer(), matchingPins(), reviewDestination(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar(), desktopSavePair() (+8 more)

### Community 59 - ".fields"
Cohesion: 0.15
Nodes (4): GrokConfirmation, GrokPreview, .values, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.11
Nodes (14): .hasChanges, LessonPanelInput, .category, .guidance, .hintRecipients, .original, .pending, .policy (+6 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "local-review.ts"
Cohesion: 0.20
Nodes (21): stageDraft(), resumeFor(), title(), autosave(), Binding, catalog(), choices(), choose() (+13 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.12
Nodes (3): LessonPanelController, .editors, .remaining

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 70 - "Problem"
Cohesion: 0.22
Nodes (8): Refusal, invalid, Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 71 - "Correction"
Cohesion: 0.22
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 72 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (55): draftSchema, testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read() (+47 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.23
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "configuration.ts"
Cohesion: 0.32
Nodes (6): args, autoSettings(), configuration(), file, settings(), clients

### Community 79 - "DesktopEnrollment"
Cohesion: 0.22
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "identity.ts"
Cohesion: 0.11
Nodes (26): claude, draftReminder(), reminderOption(), codex, cursor, desktop, grok, hook() (+18 more)

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "ref_node_fs"
Cohesion: 0.13
Nodes (16): verify(), visit(), skill, isolatedHome(), defaultHome(), storage(), operations, Approval (+8 more)

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.16
Nodes (20): desktopReview(), isReview(), launcher(), terminal(), terminalBaseline(), interactive(), manual(), isProposal() (+12 more)

### Community 86 - "read"
Cohesion: 0.15
Nodes (28): confirmGrok(), inspect(), proposalSession(), assertion(), execute(), confirmSubmission(), snapshot(), SubmissionPreview (+20 more)

### Community 87 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 88 - "NSObject"
Cohesion: 0.17
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "ref_node_child_process"
Cohesion: 0.16
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "compatibility.ts"
Cohesion: 0.37
Nodes (9): catalog(), supportedLayouts(), initializeDiscovery(), enableLocalDrafts(), initializeDrafts(), initializeLearning(), ensureSkipCounts(), initialize() (+1 more)

### Community 93 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 94 - "UnassignedPage"
Cohesion: 0.26
Nodes (3): Item, UnassignedPage, .caution

### Community 95 - "progress"
Cohesion: 0.70
Nodes (5): progress(), close(), fresh(), live(), request()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 98 - "unassigned-review.ts"
Cohesion: 0.27
Nodes (9): panelChoice(), decision(), Display, Host, Offer, reviewUnassigned(), Selection, reviewedWording() (+1 more)

### Community 99 - "LessonPanelButton"
Cohesion: 0.15
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 100 - "save-proposal.ts"
Cohesion: 0.20
Nodes (9): destination, flat, grouped, note, properties, replacement, saveTools, text (+1 more)

### Community 101 - "codex/progress.ts"
Cohesion: 0.13
Nodes (19): dynamicTools(), names, refusal(), registration(), empty, progressTools, receipt, text (+11 more)

### Community 102 - "ProposalEnrollment"
Cohesion: 0.17
Nodes (5): ProposalEnrollment, Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "check-codex.mjs"
Cohesion: 0.29
Nodes (8): check(), checkCodex(), settings(), supported, discover(), receive(), send(), matches()

### Community 104 - "lessonCommand"
Cohesion: 0.42
Nodes (9): lessonCommand(), accept(), cancel(), display(), finish(), write(), execute(), cancel() (+1 more)

### Community 106 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 108 - "desktopPilot"
Cohesion: 0.39
Nodes (6): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation()

### Community 109 - "conversation"
Cohesion: 0.62
Nodes (7): stamp(), conversation(), call(), close(), context(), observe(), transaction()

### Community 112 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 113 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 114 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 115 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

### Community 116 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 117 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

## Knowledge Gaps
- **119 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+114 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 553 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelController` connect `LessonPanelController` to `.fields`, `LessonWorkspace`, `LessonMeasurement`, `LessonPanelActions`, `AppKit`, `LessonPanelText`, `NSObject`, `LessonPanelInput`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _119 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10810810810810811 - nodes in this community are weakly interconnected._
- **Why does `Folder` connect `Folder` to `ProposalSettings`, `ProposalEnrollment`, `.init`, `Bridge`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.05669710806697108 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `ProposalEnrollment`, `Correction`, `LessonPanelLayout`, `LessonWorkspace`, `UnassignedExchange`, `.place`, `LessonMeasurement`, `.init`, `LessonPanelActions`, `.fields`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `attempt.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12648221343873517 - nodes in this community are weakly interconnected._