# Graph Report - project-memory  (2026-12-26)

## Corpus Check
- 369 files · ~129,048 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2572 nodes · 7925 edges · 130 communities (101 shown, 29 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 422 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `62f0aa6d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- LessonPair
- ProposalSettings
- LessonChannel
- Store
- .main
- refresh.cjs
- Bridge
- inbox/provenance.ts
- LessonReceipt
- dashboard.ts
- validate_pr_body.cjs
- build-review.sh
- demo.mjs
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- access
- Dashboard
- validate.ts
- pages.js
- navigation.js
- proposal-protocol.ts
- transitions.js
- desktop-review.ts
- identity.ts
- Dashboard
- digest
- connection-diagnostics.ts
- learningEpoch
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- capture/activity.ts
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
- read
- draft.ts
- validTurn
- .init
- Foundation
- .verify
- integer
- .place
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
- sharing/review.ts
- client-setup.mjs
- LessonWorkspace
- inbox.js
- UnassignedExchange
- access.ts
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
- NSObject
- desktop-queue.ts
- .installation
- proposal-stream.ts
- connection-diagnostics.js
- ProposalEnrollment
- detail-html.cjs
- lessonCommand
- validate_wiki_pr_body.cjs
- compile-styles.mjs
- .validItem
- LessonPanelButton
- connection-status.ts
- remembered.js
- Selection
- components.js
- AppKit
- projects.js
- segments.js
- .permitted
- LessonMeasurement
- lesson-section.js
- matches.ts
- mcp/serve.ts
- lesson-directory.js
- WindowProjects
- check-codex.mjs
- lessons/recall.ts
- lesson.ts
- matrix.js
- .read
- pilot.ts
- open
- State
- fields
- Action
- proposal-command.ts
- Capacity
- DesktopEnrollment.Action
- GrokPrompt
- Mode

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 82 edges
3. `digest()` - 79 edges
4. `learningEpoch()` - 59 edges
5. `access()` - 58 edges
6. `LessonPanelInput` - 52 edges
7. `fields()` - 48 edges
8. `read()` - 48 edges
9. `policy()` - 46 edges
10. `Identity` - 38 edges

## Surprising Connections (you probably didn't know these)
- `verify()` --indirect_call--> `group()`  [INFERRED]
  server/projects/confirmed-writers.ts → scripts/mac/dashboard/Web/components.js
- `apply()` --indirect_call--> `stamp()`  [INFERRED]
  server/projects/desktop-enrollment.ts → scripts/mac/dashboard/connection-sample.mjs
- `updateDocs()` --calls--> `setupCapabilities()`  [EXTRACTED]
  scripts/client-setup.mjs → server/agents/setup-capabilities.ts
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (130 total, 29 thin omitted)

### Community 0 - "LessonPair"
Cohesion: 0.12
Nodes (4): LessonPair, .valid, LessonPairs, RememberedLessons

### Community 1 - "ProposalSettings"
Cohesion: 0.12
Nodes (7): ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.18
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "Store"
Cohesion: 0.20
Nodes (29): observe(), record(), summarize(), checkpoint(), details(), correct(), claim(), current() (+21 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "Bridge"
Cohesion: 0.09
Nodes (4): Bridge, .enrollmentSelection, .mayEnroll, WebKit

### Community 7 - "inbox/provenance.ts"
Cohesion: 0.07
Nodes (78): lessonInspection(), projectPage(), PanelItem, failures, reviewOnMac(), DraftScope, lessonDraft(), LessonDraft (+70 more)

### Community 8 - "LessonReceipt"
Cohesion: 0.22
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 9 - "dashboard.ts"
Cohesion: 0.12
Nodes (33): reasons, lessonChanges(), time(), clean(), hasCredentialAssignment(), slug(), title(), permissionSummary() (+25 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "demo.mjs"
Cohesion: 0.09
Nodes (19): handle, load(), loads, _meta, missing, request(), resolve(), draft (+11 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.13
Nodes (42): confirmedWriters(), verify(), Scope, key(), setPermission(), setLearning(), approve(), changeEnrollment() (+34 more)

### Community 14 - "UnassignedView"
Cohesion: 0.11
Nodes (10): DraftRows, .isFlipped, Focus, back, next, previous, refresh, UnassignedView (+2 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "access"
Cohesion: 0.10
Nodes (45): choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), Action, desktopReview(), isReview() (+37 more)

### Community 19 - "validate.ts"
Cohesion: 0.10
Nodes (22): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+14 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (53): ReviewConnection, serveResume(), disconnect(), release(), send(), testDescriptor(), inventoryGit(), checkHead() (+45 more)

### Community 23 - "transitions.js"
Cohesion: 0.60
Nodes (4): canMove(), reduced, showMotion(), stopMotion()

### Community 24 - "desktop-review.ts"
Cohesion: 0.30
Nodes (16): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+8 more)

### Community 25 - "identity.ts"
Cohesion: 0.10
Nodes (56): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+48 more)

### Community 27 - "digest"
Cohesion: 0.11
Nodes (22): claude, draftReminder(), reminderOption(), codex, args, autoSettings(), configuration(), file (+14 more)

### Community 28 - "connection-diagnostics.ts"
Cohesion: 0.14
Nodes (40): Decision, connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate() (+32 more)

### Community 29 - "learningEpoch"
Cohesion: 0.23
Nodes (17): reader(), eligible(), withSource(), Source, learningEpoch(), checkoutRevision(), recipientKey(), Consent (+9 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.14
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.19
Nodes (12): environment(), sample(), check(), supported(), check(), checkGrok(), healthy(), output() (+4 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+3 more)

### Community 36 - "capture/activity.ts"
Cohesion: 0.17
Nodes (14): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, SkipReason (+6 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "setup-capabilities.ts"
Cohesion: 0.09
Nodes (22): empty, progressTools, receipt, text, destination, flat, grouped, note (+14 more)

### Community 39 - "Equatable"
Cohesion: 0.13
Nodes (12): Kind, directory, executable, file, Problem, invalid, missing, Resource (+4 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.12
Nodes (6): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange

### Community 46 - "codex/terminal.ts"
Cohesion: 0.23
Nodes (12): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), approved() (+4 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.15
Nodes (4): DesktopSettings, .active, .visible, DesktopSettingsView

### Community 48 - "read"
Cohesion: 0.13
Nodes (36): confirmGrok(), inspect(), proposalSession(), assertion(), execute(), saveUnassigned(), verify(), confirmSubmission() (+28 more)

### Community 49 - "draft.ts"
Cohesion: 0.12
Nodes (26): decision(), Display, Host, Offer, reviewUnassigned(), Selection, draftSchema, Correction (+18 more)

### Community 50 - "validTurn"
Cohesion: 0.17
Nodes (24): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+16 more)

### Community 52 - "Foundation"
Cohesion: 0.11
Nodes (8): CryptoKit, Darwin, Foundation, InstallationError, recoveryRequired, refused, InstallDashboard, Security

### Community 53 - ".verify"
Cohesion: 0.27
Nodes (3): LessonCountReader, Selection, .countLocations

### Community 54 - "integer"
Cohesion: 0.15
Nodes (6): Activity, .value, flag(), integer(), Reply, row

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
Cohesion: 0.17
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "call.ts"
Cohesion: 0.50
Nodes (9): lessonCall(), run(), attemptKey(), recordCandidate(), source(), observation(), receipt(), retained() (+1 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.10
Nodes (4): LessonPanelController, .editors, .remaining, LessonPanelActions

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "conversation"
Cohesion: 0.28
Nodes (12): stamp(), attempt(), close(), finish(), method(), forProject(), conversation(), call() (+4 more)

### Community 72 - "sharing/review.ts"
Cohesion: 0.24
Nodes (12): recordProof(), Card, Project, Proposal, approveShare(), decision(), invalidate(), revokeShare() (+4 more)

### Community 73 - "client-setup.mjs"
Cohesion: 0.40
Nodes (8): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged()

### Community 75 - "inbox.js"
Cohesion: 0.16
Nodes (13): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonHeader(), lessonPane(), lessons(), lessonWelcome() (+5 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.23
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "access.ts"
Cohesion: 0.12
Nodes (35): checkoutName(), lessonCheckouts(), originReader(), receiptFor(), recordOrigin(), reserveReport(), retainedReports, retainedWhere (+27 more)

### Community 78 - "agents/connection.ts"
Cohesion: 0.16
Nodes (22): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+14 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.23
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "ref_node_child_process"
Cohesion: 0.17
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 82 - "LocalWebView"
Cohesion: 0.12
Nodes (5): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.26
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "save-request.ts"
Cohesion: 0.19
Nodes (14): address(), saveProposal(), Address, Attempt, Frame, reply(), saveRequest(), abort() (+6 more)

### Community 87 - "Folder"
Cohesion: 0.17
Nodes (7): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels

### Community 88 - "NSObject"
Cohesion: 0.17
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "desktop-queue.ts"
Cohesion: 0.15
Nodes (34): owned(), storage(), verify(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables (+26 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 91 - "proposal-stream.ts"
Cohesion: 0.33
Nodes (5): execute(), cancel(), dispatch(), input, output

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 94 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 95 - "lessonCommand"
Cohesion: 0.67
Nodes (7): lessonCommand(), accept(), cancel(), display(), finish(), write(), countOnMac()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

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
Cohesion: 0.10
Nodes (7): AppKit, QuartzCore, Launch, Panel, reviewText(), show(), render()

### Community 106 - "projects.js"
Cohesion: 0.27
Nodes (12): comparison(), digits, eventKinds, eventLabels, folderName(), mix(), namedRows(), number() (+4 more)

### Community 109 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 111 - "matches.ts"
Cohesion: 0.15
Nodes (19): Signal, Notice, Probe, Sample, Selection, used, origin(), bucket() (+11 more)

### Community 112 - "mcp/serve.ts"
Cohesion: 0.15
Nodes (15): desktopSignal(), signal, manual(), observationSchema, signalSchema, learningInstructions, learningTools, lessonMessage() (+7 more)

### Community 113 - "lesson-directory.js"
Cohesion: 0.50
Nodes (3): directoryBody(), readDirectory(), showLessonTotals()

### Community 114 - "WindowProjects"
Cohesion: 0.18
Nodes (3): CaptureOverview, .entry, WindowProjects

### Community 117 - "check-codex.mjs"
Cohesion: 0.29
Nodes (8): check(), checkCodex(), settings(), supported, discover(), receive(), send(), matches()

### Community 118 - "lessons/recall.ts"
Cohesion: 0.35
Nodes (10): compare(), localHints(), recall(), retained(), Selection, readShare(), guidance(), signal() (+2 more)

### Community 119 - "lesson.ts"
Cohesion: 0.50
Nodes (4): descriptions, lessonText(), privateLessonText(), technicalDescriptions

### Community 120 - "matrix.js"
Cohesion: 0.43
Nodes (5): age(), matrix(), observation(), sourceHeading(), sourcesOnFile

### Community 123 - "pilot.ts"
Cohesion: 0.20
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+3 more)

### Community 124 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 126 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 127 - "fields"
Cohesion: 0.09
Nodes (33): verify(), visit(), skill, configurationIdentity(), fingerprint(), parent(), version(), fingerprint() (+25 more)

### Community 128 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

### Community 129 - "proposal-command.ts"
Cohesion: 0.24
Nodes (11): approvalDirectory(), authorizedLessonHost(), accept(), live(), present(), { raw, cancelled, deadline, host }, Action, actions (+3 more)

### Community 131 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 132 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 136 - "Mode"
Cohesion: 0.40
Nodes (5): Mode, confirmation, desktop, proposals, recall

## Knowledge Gaps
- **122 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+117 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 594 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalSettings`, `LessonReceipt`, `UnassignedExchange`, `UnassignedReview`, `DesktopSettings`, `.request`, `DesktopEnrollment`, `Foundation`, `.verify`, `.read`, `ProposalEnrollment`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _122 weakly-connected nodes found - possible missing edges._
- **Should `LessonPair` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `AppKit`, `LessonWorkspace`, `UnassignedExchange`, `LessonMeasurement`, `Foundation`, `integer`, `.place`, `LessonPanelLayout`, `.fields`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `AppKit`, `UnassignedExchange`, `DesktopSettings`, `.request`, `Dashboard`, `Folder`, `NSObject`, `.fields`, `ProposalEnrollment`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `Bridge` be split into smaller, more focused modules?**
  _Cohesion score 0.09462365591397849 - nodes in this community are weakly interconnected._