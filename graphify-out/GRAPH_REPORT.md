# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 343 files · ~119,206 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2405 nodes · 7383 edges · 114 communities (87 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 377 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `00acc845`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- access.ts
- ProposalSettings
- LessonChannel
- Store
- Folder
- publish-refresh.cjs
- Bridge
- access
- pilot.ts
- inbox/provenance.ts
- validate_pr_body.cjs
- build-review.sh
- check-discovery.mjs
- proposal-registry.ts
- LessonWorkspace
- add-client.js
- .request
- policy
- Dashboard
- validate.ts
- pages.js
- navigation.js
- components.js
- transitions.js
- AppKit
- observe.ts
- Dashboard
- file.ts
- desktop-enrollment.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- ref_node_child_process
- activity.js
- ask/review.ts
- client-details.js
- compile-styles.mjs
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- dashboard.ts
- filters.js
- .place
- DesktopSettings
- LessonMeasurement
- desktop-resume.ts
- save-request.ts
- .init
- Foundation
- proposal-command.ts
- integer
- LessonPanelActions
- lessons.js
- LessonPanelText
- fields
- .fields
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelSurface
- connection-diagnostics.ts
- LessonPanelController
- GrokCandidate
- Reader
- Correction
- LessonReceipt
- proposal-protocol.ts
- inbox.js
- UnassignedExchange
- demo.mjs
- .validItem
- DesktopEnrollment
- hook.ts
- .permits
- LocalWebView
- identity.ts
- Surface
- cli.ts
- digest
- open
- .run
- ref_node_fs
- .installation
- LessonPanelLayout
- connection-diagnostics.js
- .read
- UnassignedPage
- detail-html.cjs
- validate_wiki_pr_body.cjs
- Action
- progress
- LessonPanelButton
- changed.mjs
- codex/progress.ts
- Selection
- lesson-worker.ts
- NSObject
- segments.js
- desktopPilot
- State
- Panel
- Capacity
- DesktopEnrollment.Action
- DesktopSettingsView

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 77 edges
3. `digest()` - 76 edges
4. `learningEpoch()` - 56 edges
5. `access()` - 56 edges
6. `LessonPanelInput` - 49 edges
7. `policy()` - 44 edges
8. `fields()` - 42 edges
9. `read()` - 42 edges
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

## Communities (114 total, 27 thin omitted)

### Community 0 - "access.ts"
Cohesion: 0.15
Nodes (27): reader(), retainedReports, retainedWhere, Card, eligible(), Project, Proposal, withSource() (+19 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.10
Nodes (8): ProposalEnrollment, ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.15
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "Store"
Cohesion: 0.23
Nodes (25): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+17 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (17): GrokPrompt, LessonPeer, Launch, Mode, confirmation, desktop, proposals, recall (+9 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.13
Nodes (20): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { execFileSync }, git(), publish() (+12 more)

### Community 6 - "Bridge"
Cohesion: 0.15
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 7 - "access"
Cohesion: 0.05
Nodes (97): stamp(), Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect() (+89 more)

### Community 8 - "pilot.ts"
Cohesion: 0.15
Nodes (23): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+15 more)

### Community 9 - "inbox/provenance.ts"
Cohesion: 0.06
Nodes (92): PanelItem, failures, reviewOnMac(), fresh(), Correction, DraftScope, formats, lessonDraft() (+84 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.16
Nodes (35): proposalSender(), checkoutIdentity(), confirmedWriters(), current(), verify(), Scope, approve(), changeEnrollment() (+27 more)

### Community 14 - "LessonWorkspace"
Cohesion: 0.06
Nodes (13): LessonWorkspace, UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next (+5 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "policy"
Cohesion: 0.20
Nodes (22): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+14 more)

### Community 19 - "validate.ts"
Cohesion: 0.05
Nodes (71): engine, names, parts, require, source, Link, lessonCall(), run() (+63 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.13
Nodes (3): AppKit, render(), WebKit

### Community 25 - "observe.ts"
Cohesion: 0.14
Nodes (19): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+11 more)

### Community 27 - "file.ts"
Cohesion: 0.32
Nodes (13): owned(), checkSidecars(), stat(), verify(), checkLessonJournals(), checkReference(), JournalContext, JournalPair (+5 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.20
Nodes (27): connectDesktop(), pin(), capacity(), fingerprint(), stage(), manageDesktop(), apply(), preview() (+19 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.25
Nodes (20): storage(), checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity() (+12 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "ref_node_child_process"
Cohesion: 0.11
Nodes (20): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), supported (+12 more)

### Community 35 - "activity.js"
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "ask/review.ts"
Cohesion: 0.26
Nodes (13): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+5 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 39 - "SignedInstallation"
Cohesion: 0.11
Nodes (15): Kind, directory, executable, file, Problem, invalid, missing, Resource (+7 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "dashboard.ts"
Cohesion: 0.17
Nodes (21): lessonChanges(), time(), slug(), clientActivity(), display(), projectRecords(), eligible, searchTerms() (+13 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.17
Nodes (4): DesktopSettings, .active, .visible, .entry

### Community 48 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 49 - "desktop-resume.ts"
Cohesion: 0.16
Nodes (12): choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), Action, desktopReview(), ReviewConnection (+4 more)

### Community 50 - "save-request.ts"
Cohesion: 0.12
Nodes (21): address(), destination, flat, grouped, note, properties, replacement, saveProposal() (+13 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.26
Nodes (11): confirmGrok(), Action, actions, exchange(), proposalExchange(), proposalSession(), assertion(), execute() (+3 more)

### Community 54 - "integer"
Cohesion: 0.14
Nodes (6): Activity, .value, flag(), integer(), Reply, row

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.07
Nodes (7): LessonPanelPath, LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "fields"
Cohesion: 0.12
Nodes (40): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+32 more)

### Community 59 - ".fields"
Cohesion: 0.15
Nodes (4): GrokConfirmation, GrokPreview, .values, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.10
Nodes (14): LessonPanelInput, .category, .guidance, .hintRecipients, .original, .pending, .policy, .revision (+6 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "connection-diagnostics.ts"
Cohesion: 0.27
Nodes (10): clients, connectionDiagnostics(), desktop(), row(), terminal(), authority(), connectionStatus(), Evidence (+2 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.13
Nodes (4): LessonPanelController, .editors, .hasChanges, .remaining

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "Correction"
Cohesion: 0.22
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 72 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (54): draftSchema, testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read() (+46 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.23
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 79 - "DesktopEnrollment"
Cohesion: 0.22
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "hook.ts"
Cohesion: 0.16
Nodes (13): claude, draftReminder(), codex, cursor, foregroundMode(), desktop, grok, hook() (+5 more)

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "identity.ts"
Cohesion: 0.11
Nodes (23): Peer, Submission, terminal(), approved(), terminalBaseline(), ownerGone(), baselineContext(), checkoutName() (+15 more)

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.11
Nodes (24): isReview(), reminderOption(), args, autoSettings(), configuration(), file, settings(), terminal() (+16 more)

### Community 86 - "digest"
Cohesion: 0.16
Nodes (31): lessonInspection(), inspect(), projectPage(), confirmSubmission(), snapshot(), SubmissionPreview, contention(), writerConnection() (+23 more)

### Community 87 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 88 - ".run"
Cohesion: 0.17
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "ref_node_fs"
Cohesion: 0.13
Nodes (11): verify(), visit(), skill, approvalDirectory(), blockedModes, Host, launcher(), defaultHome() (+3 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 94 - "UnassignedPage"
Cohesion: 0.29
Nodes (3): Item, UnassignedPage, .caution

### Community 95 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

### Community 98 - "progress"
Cohesion: 0.70
Nodes (5): progress(), close(), fresh(), live(), request()

### Community 99 - "LessonPanelButton"
Cohesion: 0.18
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 100 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

### Community 101 - "codex/progress.ts"
Cohesion: 0.13
Nodes (20): dynamicTools(), names, refusal(), registration(), empty, progressTools, receipt, text (+12 more)

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 104 - "lesson-worker.ts"
Cohesion: 0.17
Nodes (16): lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost(), accept() (+8 more)

### Community 108 - "desktopPilot"
Cohesion: 0.39
Nodes (6): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation()

### Community 112 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 113 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 116 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 117 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

## Knowledge Gaps
- **120 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+115 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 564 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `Correction`, `LessonPanelLayout`, `.display`, `UnassignedExchange`, `LessonMeasurement`, `integer`, `LessonPanelActions`, `.fields`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _120 weakly-connected nodes found - possible missing edges._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14982578397212543 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelController` connect `LessonPanelController` to `NSObject`, `.display`, `LessonWorkspace`, `LessonMeasurement`, `LessonPanelActions`, `LessonPanelText`, `.fields`, `LessonPanelInput`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10336817653890824 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `Folder`, `NSObject`, `UnassignedExchange`, `DesktopSettings`, `Dashboard`, `AppKit`, `.fields`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._