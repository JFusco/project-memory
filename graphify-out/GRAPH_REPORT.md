# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 357 files · ~123,534 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2479 nodes · 7607 edges · 137 communities (103 shown, 34 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 401 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5421d69b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- store/read.ts
- ProposalSettings
- LessonChannel
- access.ts
- .main
- refresh.cjs
- Bridge
- access
- validTurn
- proposal-writers.ts
- validate_pr_body.cjs
- build-review.sh
- check-discovery.mjs
- learningEpoch
- UnassignedView
- add-client.js
- .request
- hook.ts
- Dashboard
- contract.ts
- pages.js
- navigation.js
- saved.ts
- transitions.js
- AppKit
- dashboard.ts
- Dashboard
- validate.ts
- desktop-enrollment.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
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
- identity.ts
- record
- .init
- Foundation
- integer
- flag
- client-setup.mjs
- lessons.js
- LessonPanelText
- desktop-review.ts
- .fields
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- .button
- call.ts
- LessonPanelController
- GrokCandidate
- Reader
- proposal-command.ts
- LessonReceipt
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- cutoff
- inbox/save.ts
- DesktopEnrollment
- ref_node_child_process
- .permits
- LocalWebView
- publish-refresh.cjs
- Surface
- cli.ts
- read
- UnassignedReview
- NSObject
- ref_node_path
- .installation
- LessonPanelLayout
- connection-diagnostics.js
- .read
- UnassignedPage
- LessonMeasurement
- validate_wiki_pr_body.cjs
- scope.ts
- LessonPanelSurface
- LessonPanelButton
- draft.ts
- ProposalEnrollment
- components.js
- digest
- State
- projects.js
- segments.js
- pilot.ts
- lessons/source.ts
- conversation
- Folder
- storeFile
- WindowProjects
- .validItem
- LessonPanelActions
- check-codex.mjs
- monitor.ts
- DesktopEnrollment.Action
- matrix.js
- connection-diagnostics.ts
- compile-styles.mjs
- sharing/review.ts
- demo.mjs
- LessonPanelField
- detail-html.cjs
- LocalAssets
- LessonPanelPath
- proposal-stream.ts
- .init
- Action
- Capacity
- launcher.ts
- visit

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 79 edges
3. `digest()` - 76 edges
4. `learningEpoch()` - 56 edges
5. `access()` - 56 edges
6. `LessonPanelInput` - 49 edges
7. `fields()` - 46 edges
8. `policy()` - 46 edges
9. `read()` - 44 edges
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

## Communities (137 total, 34 thin omitted)

### Community 0 - "store/read.ts"
Cohesion: 0.31
Nodes (11): catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), enableLocalDrafts(), initializeDrafts(), initializeLearning(), Snapshot (+3 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.11
Nodes (7): ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.18
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.06
Nodes (100): args, autoSettings(), configuration(), file, settings(), terminalBaseline(), clients, approve() (+92 more)

### Community 4 - ".main"
Cohesion: 0.08
Nodes (10): GrokPrompt, LessonPeer, Launch, Mode, confirmation, desktop, proposals, recall (+2 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "Bridge"
Cohesion: 0.15
Nodes (4): Bridge, .enrollmentSelection, .mayEnroll, WebKit

### Community 7 - "access"
Cohesion: 0.22
Nodes (23): owner(), key(), requireConnection(), reserve(), retire(), localReview(), available(), close() (+15 more)

### Community 8 - "validTurn"
Cohesion: 0.12
Nodes (30): dynamicTools(), names, refusal(), registration(), validTurn(), Frame, inputSchema, resumeRequest() (+22 more)

### Community 9 - "proposal-writers.ts"
Cohesion: 0.36
Nodes (11): checkoutRevision(), ProposalRecipient, recipientKey(), validRecipient(), Consent, current(), initialWriters(), insert() (+3 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 13 - "learningEpoch"
Cohesion: 0.15
Nodes (36): proposalSender(), checkoutIdentity(), confirmedWriters(), current(), verify(), Scope, atDesktopTarget(), verify() (+28 more)

### Community 14 - "UnassignedView"
Cohesion: 0.10
Nodes (10): DraftRows, .isFlipped, Focus, back, next, previous, refresh, UnassignedView (+2 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "hook.ts"
Cohesion: 0.14
Nodes (15): claude, draftReminder(), reminderOption(), codex, cursor, foregroundMode(), desktop, grok (+7 more)

### Community 19 - "contract.ts"
Cohesion: 0.08
Nodes (24): engine, names, parts, require, source, compiler(), DraftProposal, Field (+16 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "saved.ts"
Cohesion: 0.43
Nodes (7): canonicalCard(), uuid, savedToken(), containsSavedText(), savedHintTokens(), savedPage(), saves()

### Community 23 - "transitions.js"
Cohesion: 0.60
Nodes (4): canMove(), reduced, showMotion(), stopMotion()

### Community 24 - "AppKit"
Cohesion: 0.10
Nodes (6): AppKit, QuartzCore, Panel, reviewText(), show(), render()

### Community 25 - "dashboard.ts"
Cohesion: 0.30
Nodes (10): resumeFor(), catalog(), choices(), selected(), dashboard(), errors, failure(), projection() (+2 more)

### Community 27 - "validate.ts"
Cohesion: 0.20
Nodes (18): compare(), compile(), Observation, localHints(), recall(), retained(), Selection, ruleIdentity() (+10 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.17
Nodes (32): Decision, connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate() (+24 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.22
Nodes (20): checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), localPair(), Options (+12 more)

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

### Community 36 - "ask/review.ts"
Cohesion: 0.08
Nodes (38): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+30 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "setup-capabilities.ts"
Cohesion: 0.11
Nodes (17): empty, progressTools, receipt, text, saveTools, checkSetupCapabilities(), desktop, editor (+9 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.11
Nodes (15): Kind, directory, executable, file, Problem, invalid, missing, Resource (+7 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "agents/connection.ts"
Cohesion: 0.10
Nodes (37): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+29 more)

### Community 46 - "inbox/provenance.ts"
Cohesion: 0.29
Nodes (12): checksum(), Contributor, decode(), encode(), inventoryHintClaim, isInventoryClaim(), recordProvenance(), savedProvenance() (+4 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.22
Nodes (4): DesktopSettings, .active, .visible, DesktopSettingsView

### Community 48 - "setup-preview.ts"
Cohesion: 0.33
Nodes (10): configurationIdentity(), fingerprint(), parent(), version(), setupCapabilities(), scope(), setupPreview(), verify() (+2 more)

### Community 49 - "identity.ts"
Cohesion: 0.27
Nodes (14): Action, resumeSaved(), stageDraft(), identify(), identity(), Identity, autosave(), Binding (+6 more)

### Community 50 - "record"
Cohesion: 0.20
Nodes (18): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+10 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "integer"
Cohesion: 0.30
Nodes (3): Activity, integer(), row

### Community 55 - "client-setup.mjs"
Cohesion: 0.40
Nodes (8): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged()

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.12
Nodes (3): LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "desktop-review.ts"
Cohesion: 0.24
Nodes (20): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+12 more)

### Community 59 - ".fields"
Cohesion: 0.16
Nodes (3): GrokConfirmation, GrokPreview, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.13
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.08
Nodes (22): Correction, check, distinct, fix, .index, .message, problem, substantive (+14 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 67 - "call.ts"
Cohesion: 0.33
Nodes (12): lessonCall(), run(), attemptKey(), recordCandidate(), recordProof(), source(), observation(), receipt() (+4 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.13
Nodes (5): LessonPanelController, .editors, .hasChanges, .remaining, .values

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "proposal-command.ts"
Cohesion: 0.18
Nodes (16): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost() (+8 more)

### Community 72 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (60): ReviewConnection, serveResume(), disconnect(), release(), send(), draftSchema, testDescriptor(), inventoryGit() (+52 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "cutoff"
Cohesion: 0.23
Nodes (16): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries(), prose() (+8 more)

### Community 78 - "inbox/save.ts"
Cohesion: 0.26
Nodes (14): LessonDraft, savedId(), decideLesson(), hintRecipient(), dismissGroup(), completeGroup(), consumeCopies(), inventoryClaim (+6 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.22
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "ref_node_child_process"
Cohesion: 0.20
Nodes (4): all, changes, sha, desktopHost()

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.17
Nodes (17): choice(), macPanel(), reviewPanel(), windowPath, desktopReview(), isReview(), terminal(), manual() (+9 more)

### Community 86 - "read"
Cohesion: 0.16
Nodes (27): confirmGrok(), inspect(), proposalSession(), assertion(), execute(), confirmSubmission(), snapshot(), SubmissionPreview (+19 more)

### Community 88 - "NSObject"
Cohesion: 0.15
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "ref_node_path"
Cohesion: 0.18
Nodes (10): skill, isolatedHome(), defaultHome(), storage(), verify(), name, dashboardRequest(), operations (+2 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 94 - "UnassignedPage"
Cohesion: 0.26
Nodes (3): Item, UnassignedPage, .caution

### Community 95 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "scope.ts"
Cohesion: 0.22
Nodes (22): inboxFull(), pendingRows, storedCard(), dismissProposal(), Copy, membership(), Membership, pendingGroups() (+14 more)

### Community 98 - "LessonPanelSurface"
Cohesion: 0.13
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 99 - "LessonPanelButton"
Cohesion: 0.16
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "draft.ts"
Cohesion: 0.16
Nodes (24): decision(), Display, Host, Offer, reviewUnassigned(), fresh(), Selection, DraftScope (+16 more)

### Community 102 - "ProposalEnrollment"
Cohesion: 0.14
Nodes (5): ProposalEnrollment, Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 104 - "digest"
Cohesion: 0.18
Nodes (21): lessonInspection(), projectPage(), panelChoice(), PanelItem, lessonSelection(), failures, reviewOnMac(), Correction (+13 more)

### Community 105 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 106 - "projects.js"
Cohesion: 0.27
Nodes (12): comparison(), digits, eventKinds, eventLabels, folderName(), mix(), namedRows(), number() (+4 more)

### Community 108 - "pilot.ts"
Cohesion: 0.14
Nodes (17): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+9 more)

### Community 109 - "lessons/source.ts"
Cohesion: 0.31
Nodes (10): Signal, origin(), Earlier, matches(), reader(), Rule, eligible(), withSource() (+2 more)

### Community 111 - "conversation"
Cohesion: 0.26
Nodes (14): stamp(), attempt(), close(), finish(), method(), forProject(), conversation(), call() (+6 more)

### Community 112 - "Folder"
Cohesion: 0.17
Nodes (7): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels

### Community 113 - "storeFile"
Cohesion: 0.36
Nodes (13): owned(), checkSidecars(), stat(), storeFile(), verify(), checkLessonJournals(), checkReference(), JournalContext (+5 more)

### Community 117 - "check-codex.mjs"
Cohesion: 0.29
Nodes (8): check(), checkCodex(), settings(), supported, discover(), receive(), send(), matches()

### Community 118 - "monitor.ts"
Cohesion: 0.33
Nodes (6): Approval, Baseline, monitorScope(), Sample, sampleLessons(), State

### Community 119 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 120 - "matrix.js"
Cohesion: 0.43
Nodes (5): age(), matrix(), observation(), sourceHeading(), sourcesOnFile

### Community 121 - "connection-diagnostics.ts"
Cohesion: 0.24
Nodes (12): clients, connectionDiagnostics(), desktop(), row(), terminal(), authority(), connectionStatus(), Evidence (+4 more)

### Community 123 - "sharing/review.ts"
Cohesion: 0.35
Nodes (9): Card, Project, Proposal, approveShare(), decision(), invalidate(), revokeShare(), hasShares() (+1 more)

### Community 124 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 125 - "LessonPanelField"
Cohesion: 0.22
Nodes (3): LessonPanelField, .grouped, .isFlipped

### Community 126 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 129 - "proposal-stream.ts"
Cohesion: 0.33
Nodes (5): execute(), cancel(), dispatch(), input, output

### Community 131 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

### Community 132 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 135 - "launcher.ts"
Cohesion: 0.40
Nodes (3): blockedModes, Host, launcher()

## Knowledge Gaps
- **120 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+115 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 580 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `.button`, `LessonPanelController`, `ProposalEnrollment`, `LessonPanelLayout`, `LessonWorkspace`, `UnassignedExchange`, `.init`, `LessonPanelActions`, `.fields`, `LessonMeasurement`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _120 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `ProposalEnrollment`, `.fields`, `UnassignedExchange`, `DesktopSettings`, `.request`, `Folder`, `Dashboard`, `AppKit`, `NSObject`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05507662835249042 - nodes in this community are weakly interconnected._
- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalSettings`, `ProposalEnrollment`, `LessonReceipt`, `UnassignedExchange`, `DesktopSettings`, `.request`, `DesktopEnrollment`, `Foundation`, `UnassignedReview`, `.read`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `.main` be split into smaller, more focused modules?**
  _Cohesion score 0.07617051013277429 - nodes in this community are weakly interconnected._