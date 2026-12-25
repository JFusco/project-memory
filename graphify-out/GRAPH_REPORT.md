# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 354 files · ~122,461 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2458 nodes · 7524 edges · 123 communities (96 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 396 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e8da4633`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- compatibility.ts
- ProposalSettings
- LessonChannel
- access.ts
- Folder
- publish-refresh.cjs
- Bridge
- access
- validTurn
- scope.ts
- validate_pr_body.cjs
- build-review.sh
- configuration.ts
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- identity.ts
- Dashboard
- validate.ts
- pages.js
- navigation.js
- inbox/save.ts
- transitions.js
- AppKit
- fields
- Dashboard
- eligible.ts
- connection-diagnostics.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-codex.mjs
- activity.js
- ask/review.ts
- client-details.js
- setup-capabilities.ts
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- agents/connection.ts
- filters.js
- inbox/provenance.ts
- DesktopSettings
- setup-preview.ts
- serveResume
- observe.ts
- .init
- Foundation
- integer
- flag
- client-setup.mjs
- lessons.js
- LessonPanelText
- read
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
- lesson-worker.ts
- LessonReceipt
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- learningEpoch
- inventoryGit
- DesktopEnrollment
- ref_node_child_process
- .permits
- LocalWebView
- baseline/review.ts
- Surface
- cli.ts
- inbox/recall.ts
- open
- NSObject
- ref_node_path
- .installation
- LessonPanelLayout
- connection-diagnostics.js
- .read
- UnassignedPage
- String
- validate_wiki_pr_body.cjs
- inbox/review.ts
- .place
- LessonPanelButton
- .handle
- draft.ts
- ProposalEnrollment
- unassigned-review.ts
- measurement.ts
- State
- projects.js
- segments.js
- desktopPilot
- lessons/source.ts
- attempt.ts
- Problem
- Decodable
- .compare
- .validItem
- suggestion.ts
- serveSuggestions
- monitor.ts
- DesktopEnrollment.Action
- matrix.js
- connection-status.ts
- compile-styles.mjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 77 edges
3. `digest()` - 76 edges
4. `learningEpoch()` - 56 edges
5. `access()` - 56 edges
6. `LessonPanelInput` - 49 edges
7. `fields()` - 46 edges
8. `policy()` - 44 edges
9. `read()` - 42 edges
10. `Identity` - 38 edges

## Surprising Connections (you probably didn't know these)
- `apply()` --indirect_call--> `stamp()`  [INFERRED]
  server/projects/desktop-enrollment.ts → scripts/mac/dashboard/connection-sample.mjs
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `transaction()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `verify()` --indirect_call--> `group()`  [INFERRED]
  server/projects/confirmed-writers.ts → scripts/mac/dashboard/Web/components.js

## Import Cycles
- None detected.

## Communities (123 total, 27 thin omitted)

### Community 0 - "compatibility.ts"
Cohesion: 0.33
Nodes (9): recordProof(), catalog(), supportedLayouts(), initializeDiscovery(), initializeLearning(), initializeProofs(), ensureSkipCounts(), initialize() (+1 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.12
Nodes (7): ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.15
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.23
Nodes (25): baselineContext(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+17 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (15): GrokPrompt, LessonPeer, Launch, Mode, confirmation, desktop, proposals, recall (+7 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.06
Nodes (36): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+28 more)

### Community 6 - "Bridge"
Cohesion: 0.15
Nodes (4): Bridge, .enrollmentSelection, .mayEnroll, WebKit

### Community 7 - "access"
Cohesion: 0.13
Nodes (44): owner(), stageDraft(), title(), autosave(), Binding, catalog(), choices(), choose() (+36 more)

### Community 8 - "validTurn"
Cohesion: 0.08
Nodes (47): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+39 more)

### Community 9 - "scope.ts"
Cohesion: 0.21
Nodes (22): attested(), decisionTime(), ProposalHost, submitProposal(), expected(), confirmedWriters(), Scope, checkoutRevision() (+14 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "configuration.ts"
Cohesion: 0.07
Nodes (25): handle, load(), loads, _meta, missing, request(), resolve(), draft (+17 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.16
Nodes (31): SubmissionPreview, currentContributors(), proposalSender(), setLearning(), approve(), changeEnrollment(), manageWriters(), publish() (+23 more)

### Community 14 - "UnassignedView"
Cohesion: 0.09
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "identity.ts"
Cohesion: 0.13
Nodes (22): claude, desktopHost(), Action, desktopReview(), draftReminder(), reminderOption(), codex, resumeSaved() (+14 more)

### Community 19 - "validate.ts"
Cohesion: 0.09
Nodes (24): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+16 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "inbox/save.ts"
Cohesion: 0.20
Nodes (21): DraftScope, lessonDraft(), canonicalCard(), inboxCard(), pendingRows, savedId(), storedCard(), confirmPrivateLesson() (+13 more)

### Community 23 - "transitions.js"
Cohesion: 0.60
Nodes (4): canMove(), reduced, showMotion(), stopMotion()

### Community 25 - "fields"
Cohesion: 0.17
Nodes (24): viewBaseline(), clean(), fields(), hasCredentialAssignment(), slug(), localDay(), clientActivity(), display() (+16 more)

### Community 27 - "eligible.ts"
Cohesion: 0.19
Nodes (23): matches(), reader(), localHints(), recall(), retained(), Selection, Card, eligible() (+15 more)

### Community 28 - "connection-diagnostics.ts"
Cohesion: 0.15
Nodes (39): connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate(), snapshot() (+31 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.24
Nodes (19): checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), localPair() (+11 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-codex.mjs"
Cohesion: 0.12
Nodes (21): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), supported (+13 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+3 more)

### Community 36 - "ask/review.ts"
Cohesion: 0.18
Nodes (19): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+11 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "setup-capabilities.ts"
Cohesion: 0.07
Nodes (27): empty, progressTools, receipt, text, destination, flat, grouped, note (+19 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "agents/connection.ts"
Cohesion: 0.09
Nodes (42): Launch, Peer, Verify, Peer, Submission, terminal(), approved(), Approval (+34 more)

### Community 46 - "inbox/provenance.ts"
Cohesion: 0.17
Nodes (20): Correction, decideLesson(), hintRecipient(), LessonChoice, Measurement, checksum(), Contributor, decode() (+12 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.12
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "setup-preview.ts"
Cohesion: 0.67
Nodes (5): scope(), setupPreview(), verify(), snapshot(), setupSelection()

### Community 49 - "serveResume"
Cohesion: 0.32
Nodes (5): ReviewConnection, serveResume(), disconnect(), release(), send()

### Community 50 - "observe.ts"
Cohesion: 0.15
Nodes (19): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+11 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "integer"
Cohesion: 0.30
Nodes (3): Activity, integer(), row

### Community 55 - "client-setup.mjs"
Cohesion: 0.36
Nodes (9): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged() (+1 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.07
Nodes (7): LessonPanelPath, LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "read"
Cohesion: 0.18
Nodes (26): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+18 more)

### Community 59 - ".fields"
Cohesion: 0.16
Nodes (3): GrokConfirmation, GrokPreview, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.07
Nodes (22): Correction, check, distinct, fix, .index, .message, problem, substantive (+14 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "call.ts"
Cohesion: 0.19
Nodes (20): lessonCall(), run(), attemptKey(), recordCandidate(), compare(), bucket(), counters(), Grade (+12 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.09
Nodes (6): LessonPanelController, .editors, .hasChanges, .remaining, .values, LessonPanelActions

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "lesson-worker.ts"
Cohesion: 0.16
Nodes (17): lessonCommand(), accept(), cancel(), display(), finish(), write(), PanelItem, authorizedLessonHost() (+9 more)

### Community 72 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.15
Nodes (23): desktopCall(), desktopDraft, WorkspaceFilter, inventoryHint, decode(), Fields, only(), proposalFrames() (+15 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "learningEpoch"
Cohesion: 0.24
Nodes (17): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries(), prose() (+9 more)

### Community 78 - "inventoryGit"
Cohesion: 0.20
Nodes (17): testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining() (+9 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.13
Nodes (13): Action, enable, requalify, reset, revoke, Change, DesktopEnrollment, Entry (+5 more)

### Community 80 - "ref_node_child_process"
Cohesion: 0.16
Nodes (11): all, changes, sha, foregroundMode(), blockedModes, Host, launcher(), terminal() (+3 more)

### Community 82 - "LocalWebView"
Cohesion: 0.12
Nodes (5): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "baseline/review.ts"
Cohesion: 0.29
Nodes (15): approve(), ownerGone(), evidence(), note(), section(), sections, readBaseline(), pending() (+7 more)

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.11
Nodes (27): approvalDirectory(), choice(), macPanel(), reviewPanel(), windowPath, isReview(), terminalBaseline(), manual() (+19 more)

### Community 86 - "inbox/recall.ts"
Cohesion: 0.11
Nodes (33): configurationIdentity(), fingerprint(), parent(), version(), confirmGrok(), proposalSession(), assertion(), execute() (+25 more)

### Community 87 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 88 - "NSObject"
Cohesion: 0.21
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "ref_node_path"
Cohesion: 0.13
Nodes (24): verify(), visit(), skill, isolatedHome(), defaultHome(), owned(), storage(), checkSidecars() (+16 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 94 - "UnassignedPage"
Cohesion: 0.29
Nodes (3): Item, UnassignedPage, .caution

### Community 95 - "String"
Cohesion: 0.15
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "inbox/review.ts"
Cohesion: 0.26
Nodes (15): LessonDraft, inboxFull(), dismissGroup(), dismissProposal(), completeGroup(), consumeCopies(), membership(), pendingGroups() (+7 more)

### Community 99 - "LessonPanelButton"
Cohesion: 0.18
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "draft.ts"
Cohesion: 0.27
Nodes (12): formats, plain(), prose, reviewDraft(), scoped(), canonicalText(), displayText(), empty (+4 more)

### Community 102 - "ProposalEnrollment"
Cohesion: 0.17
Nodes (5): ProposalEnrollment, Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "unassigned-review.ts"
Cohesion: 0.21
Nodes (12): panelChoice(), decision(), Display, Host, Offer, reviewUnassigned(), fresh(), Selection (+4 more)

### Community 104 - "measurement.ts"
Cohesion: 0.33
Nodes (10): lessonInspection(), inspect(), projectPage(), lessonSelection(), failures, reviewOnMac(), Installation, measurementBinding() (+2 more)

### Community 105 - "State"
Cohesion: 0.14
Nodes (13): Capacity, available, combined, installation, pending, rate, State, enabled (+5 more)

### Community 106 - "projects.js"
Cohesion: 0.29
Nodes (11): comparison(), digits, eventKinds, eventLabels, folderName(), mix(), number(), projectList() (+3 more)

### Community 108 - "desktopPilot"
Cohesion: 0.39
Nodes (6): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation()

### Community 109 - "lessons/source.ts"
Cohesion: 0.38
Nodes (7): Signal, origin(), Earlier, Source, extended(), Selection, selection()

### Community 111 - "attempt.ts"
Cohesion: 0.21
Nodes (10): attempt(), close(), finish(), method(), Notice, Probe, Sample, Selection (+2 more)

### Community 112 - "Problem"
Cohesion: 0.22
Nodes (8): Refusal, invalid, Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 113 - "Decodable"
Cohesion: 0.39
Nodes (3): Panel, reviewText(), show()

### Community 116 - "suggestion.ts"
Cohesion: 0.25
Nodes (7): draftSchema, argumentsForSuggestion(), fieldError, instructions, properties, receipt, required

### Community 117 - "serveSuggestions"
Cohesion: 0.62
Nodes (7): hintContent(), serveSuggestions(), connected(), disconnect(), drain(), read(), send()

### Community 118 - "monitor.ts"
Cohesion: 0.33
Nodes (6): Approval, Baseline, monitorScope(), Sample, sampleLessons(), State

### Community 119 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 120 - "matrix.js"
Cohesion: 0.53
Nodes (5): age(), matrix(), observation(), sourceHeading(), sourcesOnFile

### Community 121 - "connection-status.ts"
Cohesion: 0.40
Nodes (5): authority(), connectionStatus(), Evidence, Grant, Observation

## Knowledge Gaps
- **121 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+116 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 579 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `.place`, `LessonPanelSurface`, `LessonPanelController`, `ProposalEnrollment`, `LessonPanelLayout`, `LessonWorkspace`, `UnassignedExchange`, `Decodable`, `.compare`, `.fields`, `String`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _121 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.12310606060606061 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelController` connect `LessonPanelController` to `LessonWorkspace`, `AppKit`, `LessonPanelText`, `NSObject`, `LessonPanelInput`, `String`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `Folder`, `ProposalEnrollment`, `.fields`, `UnassignedExchange`, `DesktopSettings`, `.request`, `Dashboard`, `AppKit`, `NSObject`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.051615051615051616 - nodes in this community are weakly interconnected._