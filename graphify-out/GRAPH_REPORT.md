# Graph Report - project-memory  (2026-12-26)

## Corpus Check
- 363 files · ~126,331 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2516 nodes · 7771 edges · 137 communities (108 shown, 29 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 406 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0f0b0761`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- hasInbox
- ProposalSettings
- LessonChannel
- access.ts
- .main
- refresh.cjs
- Bridge
- scope.ts
- inbox/save.ts
- dashboard.ts
- validate_pr_body.cjs
- build-review.sh
- demo.mjs
- proposal-registry.ts
- UnassignedView
- add-client.js
- LessonReceipt
- fields
- Dashboard
- validate.ts
- pages.js
- navigation.js
- inventoryGit
- transitions.js
- desktop-review.ts
- access
- Dashboard
- identity.ts
- learningEpoch
- proposal-writers.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- observe.ts
- client-details.js
- setup-capabilities.ts
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- proposal-protocol.ts
- filters.js
- cli.ts
- DesktopSettings
- digest
- draft.ts
- pilot.ts
- .init
- Foundation
- Activity
- integer
- .place
- lessons.js
- LessonPanelText
- lessons/source.ts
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
- sessions/connection.ts
- eligible.ts
- client-setup.mjs
- AppKit
- inbox.js
- UnassignedExchange
- projects/learning.ts
- agents/connection.ts
- DesktopEnrollment
- ref_node_child_process
- .permits
- LocalWebView
- publish-refresh.cjs
- Surface
- save-request.ts
- serveResume
- Folder
- NSObject
- desktop-queue.ts
- .installation
- proposal-stream.ts
- connection-diagnostics.js
- proposals.ts
- detail-html.cjs
- lessonCommand
- validate_wiki_pr_body.cjs
- compile-styles.mjs
- ask/review.ts
- LessonPanelButton
- inbox/provenance.ts
- Selection
- components.js
- decide.ts
- Panel
- projects.js
- segments.js
- .permitted
- LessonMeasurement
- lesson-section.js
- attempt.ts
- mcp/serve.ts
- lesson-directory.js
- WindowProjects
- LessonPanelField
- LessonPanelActions
- check-codex.mjs
- lessons/recall.ts
- rule.ts
- matrix.js
- .read
- Correction
- desktopPilot
- open
- LessonPanelPath
- State
- monitor.ts
- Action
- proposal-command.ts
- .init
- Capacity
- DesktopEnrollment.Action
- GrokPrompt
- Mode

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 81 edges
3. `digest()` - 79 edges
4. `learningEpoch()` - 59 edges
5. `access()` - 58 edges
6. `LessonPanelInput` - 52 edges
7. `fields()` - 46 edges
8. `policy()` - 46 edges
9. `read()` - 46 edges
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

## Communities (137 total, 29 thin omitted)

### Community 0 - "hasInbox"
Cohesion: 0.30
Nodes (12): catalog(), supportedLayouts(), draftVariants(), initializeDiscovery(), enableLocalDrafts(), initializeDrafts(), hasInbox(), initializeInbox() (+4 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.10
Nodes (8): ProposalEnrollment, ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.15
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.23
Nodes (25): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+17 more)

### Community 4 - ".main"
Cohesion: 0.20
Nodes (3): Launch, ProposalExchange, ProposalLaunch

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "Bridge"
Cohesion: 0.15
Nodes (4): Bridge, .enrollmentSelection, .mayEnroll, WebKit

### Community 7 - "scope.ts"
Cohesion: 0.25
Nodes (19): inboxFull(), storedCard(), dismissProposal(), completeGroup(), Copy, membership(), Membership, pendingGroups() (+11 more)

### Community 8 - "inbox/save.ts"
Cohesion: 0.21
Nodes (21): DraftScope, lessonDraft(), LessonDraft, canonicalCard(), cardKey(), inboxCard(), pendingRows, savedId() (+13 more)

### Community 9 - "dashboard.ts"
Cohesion: 0.21
Nodes (18): defaultHome(), clientActivity(), eligible, visible(), captureOverview(), clientCounts(), count(), projectCounts() (+10 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "demo.mjs"
Cohesion: 0.09
Nodes (19): handle, load(), loads, _meta, missing, request(), resolve(), draft (+11 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.18
Nodes (27): approve(), changeEnrollment(), manageWriters(), publish(), interruptedRemoval(), membershipView(), missingDestination(), canonicalPath() (+19 more)

### Community 14 - "UnassignedView"
Cohesion: 0.10
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "LessonReceipt"
Cohesion: 0.09
Nodes (10): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting (+2 more)

### Community 17 - "fields"
Cohesion: 0.19
Nodes (27): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+19 more)

### Community 19 - "validate.ts"
Cohesion: 0.10
Nodes (21): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+13 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "inventoryGit"
Cohesion: 0.20
Nodes (18): testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining() (+10 more)

### Community 23 - "transitions.js"
Cohesion: 0.60
Nodes (4): canMove(), reduced, showMotion(), stopMotion()

### Community 24 - "desktop-review.ts"
Cohesion: 0.12
Nodes (41): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+33 more)

### Community 25 - "access"
Cohesion: 0.18
Nodes (29): owner(), stageDraft(), resumeFor(), choose(), connection(), key(), requireConnection(), reserve() (+21 more)

### Community 27 - "identity.ts"
Cohesion: 0.08
Nodes (32): claude, draftReminder(), reminderOption(), codex, args, autoSettings(), configuration(), file (+24 more)

### Community 28 - "learningEpoch"
Cohesion: 0.10
Nodes (52): configurationIdentity(), fingerprint(), parent(), version(), connectDesktop(), pin(), capacity(), desktopPage() (+44 more)

### Community 29 - "proposal-writers.ts"
Cohesion: 0.22
Nodes (18): attested(), ProposalHost, submitProposal(), expected(), checkoutRevision(), ProposalRecipient, recipientKey(), validRecipient() (+10 more)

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
Cohesion: 0.21
Nodes (11): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+3 more)

### Community 36 - "observe.ts"
Cohesion: 0.13
Nodes (22): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+14 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "setup-capabilities.ts"
Cohesion: 0.18
Nodes (13): checkSetupCapabilities(), desktop, editor, guide, manual, review, setupCapabilities(), tasks (+5 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.11
Nodes (15): Kind, directory, executable, file, Problem, invalid, missing, Resource (+7 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.18
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "proposal-protocol.ts"
Cohesion: 0.21
Nodes (17): desktopCall(), desktopDraft, WorkspaceFilter, Fields, only(), record(), requestId(), capabilities() (+9 more)

### Community 46 - "cli.ts"
Cohesion: 0.13
Nodes (20): choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), Action, desktopReview(), isReview() (+12 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.17
Nodes (4): DesktopSettings, .active, .visible, DesktopSettingsView

### Community 48 - "digest"
Cohesion: 0.13
Nodes (39): confirmGrok(), lessonInspection(), inspect(), projectPage(), proposalSession(), assertion(), execute(), confirmSubmission() (+31 more)

### Community 49 - "draft.ts"
Cohesion: 0.18
Nodes (18): draftSchema, formats, plain(), prose, reviewDraft(), scoped(), canonicalText(), displayText() (+10 more)

### Community 50 - "pilot.ts"
Cohesion: 0.12
Nodes (37): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+29 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 54 - "integer"
Cohesion: 0.13
Nodes (5): .value, Lessons, flag(), integer(), Reply

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.15
Nodes (3): LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "lessons/source.ts"
Cohesion: 0.35
Nodes (9): Signal, origin(), Earlier, matches(), reader(), Rule, Source, Selection (+1 more)

### Community 59 - ".fields"
Cohesion: 0.16
Nodes (3): GrokConfirmation, GrokPreview, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.10
Nodes (14): .guidance, .policy, LessonPanelInput, .category, .hintRecipients, .original, .pending, .revision (+6 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "call.ts"
Cohesion: 0.37
Nodes (11): lessonCall(), run(), attemptKey(), recordCandidate(), recordProof(), source(), observation(), receipt() (+3 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.13
Nodes (5): LessonPanelController, .editors, .hasChanges, .remaining, .values

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "sessions/connection.ts"
Cohesion: 0.22
Nodes (17): stamp(), title(), autosave(), Binding, catalog(), choices(), assign(), Connection (+9 more)

### Community 72 - "eligible.ts"
Cohesion: 0.29
Nodes (12): Card, eligible(), Project, Proposal, withSource(), approveShare(), decision(), invalidate() (+4 more)

### Community 73 - "client-setup.mjs"
Cohesion: 0.40
Nodes (8): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged()

### Community 74 - "AppKit"
Cohesion: 0.06
Nodes (4): AppKit, QuartzCore, LessonWorkspace, render()

### Community 75 - "inbox.js"
Cohesion: 0.16
Nodes (13): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonHeader(), lessonPane(), lessons(), lessonWelcome() (+5 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.14
Nodes (6): .selection, .choice, UnassignedExchange, Item, UnassignedPage, .caution

### Community 77 - "projects/learning.ts"
Cohesion: 0.18
Nodes (20): fresh(), lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries() (+12 more)

### Community 78 - "agents/connection.ts"
Cohesion: 0.10
Nodes (36): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+28 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.22
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "ref_node_child_process"
Cohesion: 0.29
Nodes (3): all, changes, sha

### Community 82 - "LocalWebView"
Cohesion: 0.12
Nodes (5): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "save-request.ts"
Cohesion: 0.11
Nodes (21): destination, flat, grouped, note, properties, replacement, saveProposal(), saveTools (+13 more)

### Community 86 - "serveResume"
Cohesion: 0.32
Nodes (5): ReviewConnection, serveResume(), disconnect(), release(), send()

### Community 87 - "Folder"
Cohesion: 0.17
Nodes (7): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels

### Community 88 - "NSObject"
Cohesion: 0.15
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "desktop-queue.ts"
Cohesion: 0.10
Nodes (40): verify(), visit(), skill, owned(), storage(), checkCompatibility(), checkDurability(), queueDurability() (+32 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 91 - "proposal-stream.ts"
Cohesion: 0.33
Nodes (5): execute(), cancel(), dispatch(), input, output

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 93 - "proposals.ts"
Cohesion: 0.23
Nodes (13): hintContent(), inventoryHint, decode(), proposalFrames(), ProposalMode, ProposalReply, serveSuggestions(), connected() (+5 more)

### Community 94 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 95 - "lessonCommand"
Cohesion: 0.80
Nodes (6): lessonCommand(), accept(), cancel(), display(), finish(), write()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 98 - "ask/review.ts"
Cohesion: 0.22
Nodes (17): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+9 more)

### Community 99 - "LessonPanelButton"
Cohesion: 0.16
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "inbox/provenance.ts"
Cohesion: 0.19
Nodes (18): Installation, Measurement, checksum(), Contributor, currentContributors(), decode(), encode(), inventoryClaim (+10 more)

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 104 - "decide.ts"
Cohesion: 0.19
Nodes (16): PanelItem, lessonSelection(), failures, reviewOnMac(), Correction, decideLesson(), hintRecipient(), LessonChoice (+8 more)

### Community 105 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 106 - "projects.js"
Cohesion: 0.27
Nodes (12): comparison(), digits, eventKinds, eventLabels, folderName(), mix(), namedRows(), number() (+4 more)

### Community 109 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 111 - "attempt.ts"
Cohesion: 0.13
Nodes (18): Guidance, attempt(), close(), finish(), method(), Notice, Probe, Sample (+10 more)

### Community 112 - "mcp/serve.ts"
Cohesion: 0.14
Nodes (14): empty, progressTools, receipt, text, desktopSignal(), signal, learningInstructions, lessonMessage() (+6 more)

### Community 113 - "lesson-directory.js"
Cohesion: 0.50
Nodes (3): directoryBody(), readDirectory(), showLessonTotals()

### Community 115 - "LessonPanelField"
Cohesion: 0.15
Nodes (3): LessonPanelField, .grouped, .isFlipped

### Community 117 - "check-codex.mjs"
Cohesion: 0.29
Nodes (8): check(), checkCodex(), settings(), supported, discover(), receive(), send(), matches()

### Community 118 - "lessons/recall.ts"
Cohesion: 0.27
Nodes (12): localHints(), recall(), retained(), Selection, readShare(), guidance(), signal(), snapshot() (+4 more)

### Community 119 - "rule.ts"
Cohesion: 0.27
Nodes (8): compare(), Observation, ruleIdentity(), Target, descriptions, lessonText(), privateLessonText(), technicalDescriptions

### Community 120 - "matrix.js"
Cohesion: 0.43
Nodes (5): age(), matrix(), observation(), sourceHeading(), sourcesOnFile

### Community 122 - "Correction"
Cohesion: 0.22
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 123 - "desktopPilot"
Cohesion: 0.39
Nodes (6): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation()

### Community 124 - "open"
Cohesion: 0.54
Nodes (8): approved(), open(), begin(), check(), end(), request(), stop(), verify()

### Community 126 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 127 - "monitor.ts"
Cohesion: 0.33
Nodes (6): Approval, Baseline, monitorScope(), Sample, sampleLessons(), State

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
- **120 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+115 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 586 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `AppKit`, `UnassignedExchange`, `LessonMeasurement`, `LessonPanelActions`, `integer`, `.place`, `Correction`, `.fields`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _120 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10220673635307782 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `AppKit`, `UnassignedExchange`, `DesktopSettings`, `LessonReceipt`, `Dashboard`, `Folder`, `NSObject`, `.fields`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._
- **Why does `AppKit` connect `AppKit` to `ProposalSettings`, `LessonPanelButton`, `DesktopEnrollment.Action`, `.main`, `Bridge`, `Panel`, `UnassignedView`, `LocalWebView`, `LessonPanelField`, `LessonPanelInput`, `.place`, `NSObject`, `.fields`, `LessonPanelPicker`, `LessonPanelPath`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `Bridge` be split into smaller, more focused modules?**
  _Cohesion score 0.14619883040935672 - nodes in this community are weakly interconnected._