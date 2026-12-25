# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 360 files · ~125,159 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2501 nodes · 7680 edges · 124 communities (96 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 403 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `23b4a607`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- compatibility.ts
- ProposalSettings
- LessonChannel
- access.ts
- Folder
- refresh.cjs
- Bridge
- scope.ts
- codex/terminal.ts
- fields
- validate_pr_body.cjs
- build-review.sh
- desktop-resume.ts
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- digest
- Dashboard
- contract.ts
- pages.js
- navigation.js
- proposal-protocol.ts
- transitions.js
- AppKit
- unassigned-review.ts
- Dashboard
- validate.ts
- desktop-enrollment.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-codex.mjs
- activity.js
- identity.ts
- client-details.js
- client-setup.mjs
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- sessions/connection.ts
- filters.js
- LessonMeasurement
- DesktopSettings
- read
- save-request.ts
- validTurn
- .init
- Foundation
- Activity
- integer
- setup-preview.ts
- lessons.js
- LessonPanelText
- desktop-review.ts
- .fields
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelSurface
- eligible.ts
- LessonPanelController
- GrokCandidate
- Reader
- proposal-command.ts
- LessonReceipt
- suggestion.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- dashboard.ts
- agents/connection.ts
- DesktopEnrollment
- ref_node_child_process
- .permits
- LocalWebView
- publish-refresh.cjs
- Surface
- setup-capabilities.ts
- learningEpoch
- mac-review.ts
- NSObject
- ref_node_path
- .installation
- LessonPanelLayout
- connection-diagnostics.js
- .read
- UnassignedPage
- compile-lessons.mjs
- validate_wiki_pr_body.cjs
- inbox/provenance.ts
- open
- LessonPanelButton
- Problem
- ProposalEnrollment
- components.js
- State
- Panel
- projects.js
- segments.js
- desktopPilot
- draft.ts
- lesson-section.js
- attempt.ts
- Action
- lesson-directory.js
- WindowProjects
- Capacity
- DesktopEnrollment.Action
- discover
- matrix.js
- LocalAssets
- lesson-worker.ts
- .init

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 80 edges
3. `digest()` - 78 edges
4. `learningEpoch()` - 56 edges
5. `access()` - 56 edges
6. `LessonPanelInput` - 52 edges
7. `fields()` - 46 edges
8. `policy()` - 46 edges
9. `read()` - 44 edges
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

## Communities (124 total, 28 thin omitted)

### Community 0 - "compatibility.ts"
Cohesion: 0.21
Nodes (17): originReader(), receiptFor(), recordOrigin(), reserveReport(), catalog(), checkCompatibility(), supportedLayouts(), draftVariants() (+9 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.12
Nodes (7): ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.15
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.21
Nodes (28): observe(), record(), checkpoint(), details(), correct(), claim(), current(), resume() (+20 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (17): GrokPrompt, LessonPeer, Launch, Mode, confirmation, desktop, proposals, recall (+9 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.21
Nodes (12): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { appendFileSync, readFileSync }, { execFileSync } (+4 more)

### Community 6 - "Bridge"
Cohesion: 0.15
Nodes (4): Bridge, .enrollmentSelection, .mayEnroll, WebKit

### Community 7 - "scope.ts"
Cohesion: 0.17
Nodes (26): fresh(), inboxFull(), pendingRows, dismissProposal(), Copy, membership(), pendingGroups(), scopedWriters (+18 more)

### Community 8 - "codex/terminal.ts"
Cohesion: 0.19
Nodes (15): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), desktopSignal() (+7 more)

### Community 9 - "fields"
Cohesion: 0.07
Nodes (61): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, viewBaseline() (+53 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.20
Nodes (10): input, web, fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections() (+2 more)

### Community 12 - "desktop-resume.ts"
Cohesion: 0.06
Nodes (31): handle, load(), loads, _meta, missing, request(), resolve(), draft (+23 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.11
Nodes (44): proposalSender(), checkoutIdentity(), clients, connectionDiagnostics(), desktop(), row(), terminal(), authority() (+36 more)

### Community 14 - "UnassignedView"
Cohesion: 0.09
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "digest"
Cohesion: 0.10
Nodes (35): claude, isReview(), draftReminder(), reminderOption(), codex, cursor, desktop, grok (+27 more)

### Community 19 - "contract.ts"
Cohesion: 0.18
Nodes (9): Field, guidanceSchema, narrative, observationSchema, receiptSchema, Shape, signalSchema, Value (+1 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "proposal-protocol.ts"
Cohesion: 0.08
Nodes (48): testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining() (+40 more)

### Community 23 - "transitions.js"
Cohesion: 0.60
Nodes (4): canMove(), reduced, showMotion(), stopMotion()

### Community 24 - "AppKit"
Cohesion: 0.12
Nodes (3): AppKit, LessonPanelLayout, render()

### Community 25 - "unassigned-review.ts"
Cohesion: 0.15
Nodes (23): panelChoice(), decision(), Display, Host, Offer, Selection, DraftScope, lessonDraft() (+15 more)

### Community 27 - "validate.ts"
Cohesion: 0.27
Nodes (10): compile(), compiler(), DraftProposal, Guidance, Observation, Receipt, Signal, empty (+2 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.20
Nodes (31): connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate(), snapshot() (+23 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.24
Nodes (16): checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), Options, publish() (+8 more)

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

### Community 36 - "identity.ts"
Cohesion: 0.14
Nodes (30): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+22 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "client-setup.mjs"
Cohesion: 0.36
Nodes (9): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged() (+1 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "sessions/connection.ts"
Cohesion: 0.14
Nodes (35): owner(), stageDraft(), resumeFor(), title(), autosave(), Binding, catalog(), choices() (+27 more)

### Community 46 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.15
Nodes (4): DesktopSettings, .active, .visible, DesktopSettingsView

### Community 48 - "read"
Cohesion: 0.25
Nodes (10): args, autoSettings(), configuration(), file, settings(), connectInventoryRecall(), inspect(), reservationTimeout() (+2 more)

### Community 49 - "save-request.ts"
Cohesion: 0.19
Nodes (14): address(), saveProposal(), Address, Attempt, Frame, reply(), saveRequest(), abort() (+6 more)

### Community 50 - "validTurn"
Cohesion: 0.16
Nodes (24): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+16 more)

### Community 52 - "Foundation"
Cohesion: 0.20
Nodes (3): Darwin, Foundation, Security

### Community 54 - "integer"
Cohesion: 0.17
Nodes (4): Lessons, flag(), integer(), Reply

### Community 55 - "setup-preview.ts"
Cohesion: 0.35
Nodes (10): configurationIdentity(), fingerprint(), parent(), version(), scope(), setupPreview(), verify(), snapshot() (+2 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.07
Nodes (7): LessonPanelPath, LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "desktop-review.ts"
Cohesion: 0.20
Nodes (24): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+16 more)

### Community 59 - ".fields"
Cohesion: 0.15
Nodes (4): GrokConfirmation, GrokPreview, .values, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.13
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.07
Nodes (22): .guidance, .policy, Correction, check, distinct, fix, .index, .message (+14 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.16
Nodes (6): CryptoKit, ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (8): LessonPanelLayout, LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "eligible.ts"
Cohesion: 0.14
Nodes (33): lessonCall(), run(), attemptKey(), recordCandidate(), compare(), origin(), Earlier, matches() (+25 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.09
Nodes (5): LessonPanelController, .editors, .hasChanges, .remaining, LessonPanelActions

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "proposal-command.ts"
Cohesion: 0.22
Nodes (10): approvalDirectory(), confirmGrok(), Action, actions, exchange(), proposalExchange(), proposalSession(), assertion() (+2 more)

### Community 72 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 73 - "suggestion.ts"
Cohesion: 0.29
Nodes (6): draftSchema, fieldError, instructions, properties, receipt, required

### Community 75 - "inbox.js"
Cohesion: 0.16
Nodes (13): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonHeader(), lessonPane(), lessons(), lessonWelcome() (+5 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.23
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "dashboard.ts"
Cohesion: 0.10
Nodes (33): lessonChanges(), time(), recordProof(), retainedReports, retainedWhere, Card, Project, approveShare() (+25 more)

### Community 78 - "agents/connection.ts"
Cohesion: 0.09
Nodes (38): Launch, Peer, Verify, Approval, connect(), check(), disconnect(), verifySource() (+30 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.20
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "ref_node_child_process"
Cohesion: 0.16
Nodes (9): all, changes, sha, foregroundMode(), blockedModes, Host, launcher(), codexHost() (+1 more)

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.16
Nodes (13): { execFileSync }, files, isMapInput(), mapOnly(), { execFileSync }, git(), publish(), { setTimeout: delay } (+5 more)

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "setup-capabilities.ts"
Cohesion: 0.08
Nodes (25): empty, progressTools, receipt, text, destination, flat, grouped, note (+17 more)

### Community 86 - "learningEpoch"
Cohesion: 0.15
Nodes (33): confirmSubmission(), snapshot(), SubmissionPreview, connectConfirmedWriter(), contention(), writerConnection(), bind(), deliver() (+25 more)

### Community 87 - "mac-review.ts"
Cohesion: 0.33
Nodes (10): lessonInspection(), inspect(), projectPage(), lessonSelection(), failures, reviewOnMac(), Installation, measurementBinding() (+2 more)

### Community 88 - "NSObject"
Cohesion: 0.17
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "ref_node_path"
Cohesion: 0.12
Nodes (28): verify(), visit(), skill, isolatedHome(), defaultHome(), owned(), storage(), checkSidecars() (+20 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 94 - "UnassignedPage"
Cohesion: 0.29
Nodes (3): Item, UnassignedPage, .caution

### Community 95 - "compile-lessons.mjs"
Cohesion: 0.22
Nodes (5): engine, names, parts, require, source

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "inbox/provenance.ts"
Cohesion: 0.14
Nodes (30): decideLesson(), hintRecipient(), LessonChoice, dismissGroup(), Measurement, completeGroup(), consumeCopies(), Membership (+22 more)

### Community 98 - "open"
Cohesion: 0.54
Nodes (8): approved(), open(), begin(), check(), end(), request(), stop(), verify()

### Community 99 - "LessonPanelButton"
Cohesion: 0.18
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 102 - "ProposalEnrollment"
Cohesion: 0.17
Nodes (5): ProposalEnrollment, Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 104 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 105 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 106 - "projects.js"
Cohesion: 0.27
Nodes (12): comparison(), digits, eventKinds, eventLabels, folderName(), mix(), namedRows(), number() (+4 more)

### Community 108 - "desktopPilot"
Cohesion: 0.39
Nodes (6): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation()

### Community 109 - "draft.ts"
Cohesion: 0.19
Nodes (16): Correction, formats, plain(), prose, reviewDraft(), scoped(), canonicalText(), displayText() (+8 more)

### Community 111 - "attempt.ts"
Cohesion: 0.14
Nodes (17): attempt(), close(), finish(), method(), Notice, Probe, Sample, Selection (+9 more)

### Community 112 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

### Community 115 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 116 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 117 - "discover"
Cohesion: 0.47
Nodes (4): discover(), receive(), send(), matches()

### Community 120 - "matrix.js"
Cohesion: 0.43
Nodes (5): age(), matrix(), observation(), sourceHeading(), sourcesOnFile

### Community 129 - "lesson-worker.ts"
Cohesion: 0.16
Nodes (17): lessonCommand(), accept(), cancel(), display(), finish(), write(), PanelItem, authorizedLessonHost() (+9 more)

## Knowledge Gaps
- **120 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+115 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 582 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `ProposalEnrollment`, `LessonPanelLayout`, `LessonWorkspace`, `UnassignedExchange`, `LessonMeasurement`, `AppKit`, `.fields`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _120 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.11942959001782531 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `Folder`, `ProposalEnrollment`, `.fields`, `UnassignedExchange`, `DesktopSettings`, `Dashboard`, `AppKit`, `NSObject`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._
- **Why does `AppKit` connect `AppKit` to `ProposalSettings`, `LessonPanelSurface`, `Folder`, `Bridge`, `Panel`, `LessonWorkspace`, `UnassignedExchange`, `UnassignedView`, `DesktopSettings`, `DesktopEnrollment.Action`, `NSObject`, `LessonPanelText`, `.fields`, `LessonPanelPicker`, `LocalAssets`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.05228105228105228 - nodes in this community are weakly interconnected._