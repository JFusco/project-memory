# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 342 files · ~118,726 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2396 nodes · 7371 edges · 112 communities (84 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 376 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8663cc2e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- projects/learning.ts
- ProposalSettings
- LessonChannel
- access.ts
- Folder
- publish-refresh.cjs
- attempt.ts
- agents/connection.ts
- record
- inbox/provenance.ts
- validate_pr_body.cjs
- build-review.sh
- access
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- fields
- Dashboard
- lessons/source.ts
- pages.js
- navigation.js
- validate.ts
- transitions.js
- AppKit
- observe.ts
- Dashboard
- confirmed-writers.ts
- desktop-enrollment.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- demo.mjs
- activity.js
- identity.ts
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
- ref_node_crypto
- Bridge
- LessonPanelActions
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
- policy
- LessonPanelPath
- DesktopEnrollment
- digest
- .permits
- LocalWebView
- monitor.ts
- Surface
- cli.ts
- learningEpoch
- validTurn
- NSObject
- ref_node_child_process
- .installation
- LessonPanelLayout
- UnassignedReview
- .read
- UnassignedPage
- architecture.mjs
- validate_wiki_pr_body.cjs
- LessonPanelButton
- mcp/serve.ts
- Selection
- lessonCommand
- LocalAssets
- segments.js
- pilot.ts
- conversation
- State
- Panel
- Capacity
- DesktopEnrollment.Action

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
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `transaction()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (112 total, 28 thin omitted)

### Community 0 - "projects/learning.ts"
Cohesion: 0.11
Nodes (36): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, Card, Project (+28 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.11
Nodes (8): ProposalEnrollment, ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.15
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.24
Nodes (24): checkpoint(), details(), correct(), claim(), current(), resume(), save(), saveFor() (+16 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (16): GrokPrompt, LessonPeer, Mode, confirmation, desktop, proposals, recall, ProposalExchange (+8 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (35): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+27 more)

### Community 6 - "attempt.ts"
Cohesion: 0.13
Nodes (19): Link, attempt(), close(), finish(), method(), Notice, Probe, Sample (+11 more)

### Community 7 - "agents/connection.ts"
Cohesion: 0.11
Nodes (32): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+24 more)

### Community 8 - "record"
Cohesion: 0.20
Nodes (18): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+10 more)

### Community 9 - "inbox/provenance.ts"
Cohesion: 0.05
Nodes (102): lessonInspection(), inspect(), projectPage(), panelChoice(), PanelItem, lessonSelection(), failures, reviewOnMac() (+94 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "access"
Cohesion: 0.21
Nodes (20): owner(), run(), available(), current(), select(), canCreate(), finish(), save() (+12 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.14
Nodes (34): proposalSender(), clients, connectionDiagnostics(), desktop(), row(), terminal(), authority(), connectionStatus() (+26 more)

### Community 14 - "UnassignedView"
Cohesion: 0.11
Nodes (10): DraftRows, .isFlipped, Focus, back, next, previous, refresh, UnassignedView (+2 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "fields"
Cohesion: 0.26
Nodes (16): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+8 more)

### Community 19 - "lessons/source.ts"
Cohesion: 0.15
Nodes (33): lessonCall(), attemptKey(), recordCandidate(), compare(), origin(), Earlier, matches(), reader() (+25 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "validate.ts"
Cohesion: 0.10
Nodes (24): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+16 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.11
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "observe.ts"
Cohesion: 0.15
Nodes (19): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+11 more)

### Community 27 - "confirmed-writers.ts"
Cohesion: 0.21
Nodes (18): Scope, checkoutRevision(), ProposalRecipient, recipientKey(), validRecipient(), localProvider(), Consent, current() (+10 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.19
Nodes (31): connectDesktop(), pin(), capacity(), desktopPage(), projection(), snapshot(), desktopCard(), fingerprint() (+23 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.15
Nodes (34): owned(), storage(), verify(), checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop() (+26 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "demo.mjs"
Cohesion: 0.05
Nodes (39): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), supported (+31 more)

### Community 35 - "activity.js"
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "identity.ts"
Cohesion: 0.21
Nodes (18): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+10 more)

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

### Community 44 - "dashboard.ts"
Cohesion: 0.17
Nodes (21): clean(), hasCredentialAssignment(), slug(), localDay(), clientActivity(), display(), projectRecords(), eligible (+13 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.14
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 49 - "desktop-resume.ts"
Cohesion: 0.16
Nodes (11): choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), Action, ReviewConnection, serveResume() (+3 more)

### Community 50 - "save-request.ts"
Cohesion: 0.11
Nodes (22): address(), destination, flat, grouped, note, properties, replacement, saveProposal() (+14 more)

### Community 52 - "Foundation"
Cohesion: 0.18
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "ref_node_crypto"
Cohesion: 0.16
Nodes (17): approvalDirectory(), confirmGrok(), authorizedLessonHost(), accept(), live(), present(), { raw, cancelled, deadline, host }, Action (+9 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.09
Nodes (6): LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "desktop-review.ts"
Cohesion: 0.18
Nodes (26): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+18 more)

### Community 59 - ".fields"
Cohesion: 0.15
Nodes (4): GrokConfirmation, GrokPreview, .values, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.09
Nodes (15): LessonPanelInput, .category, .guidance, .hintRecipients, .original, .pending, .policy, .revision (+7 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.17
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "local-review.ts"
Cohesion: 0.20
Nodes (22): stageDraft(), resumeFor(), skipped, title(), autosave(), Binding, catalog(), choices() (+14 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.13
Nodes (4): LessonPanelController, .editors, .hasChanges, .remaining

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 70 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 71 - "Correction"
Cohesion: 0.22
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 72 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (53): execute(), cancel(), dispatch(), input, output, testDescriptor(), inventoryGit(), checkHead() (+45 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.23
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "policy"
Cohesion: 0.24
Nodes (12): args, autoSettings(), configuration(), file, settings(), clients, disable(), Policy (+4 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.16
Nodes (13): Action, enable, requalify, reset, revoke, Change, DesktopEnrollment, Entry (+5 more)

### Community 80 - "digest"
Cohesion: 0.17
Nodes (14): claude, draftReminder(), reminderOption(), codex, cursor, desktop, grok, hook() (+6 more)

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "monitor.ts"
Cohesion: 0.33
Nodes (6): Approval, Baseline, monitorScope(), Sample, sampleLessons(), State

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.11
Nodes (24): skill, desktopReview(), isReview(), terminal(), manual(), isProposal(), clear(), ownerGone() (+16 more)

### Community 86 - "learningEpoch"
Cohesion: 0.16
Nodes (32): verify(), confirmSubmission(), snapshot(), SubmissionPreview, contention(), writerConnection(), bind(), deliver() (+24 more)

### Community 87 - "validTurn"
Cohesion: 0.18
Nodes (19): dynamicTools(), validTurn(), Frame, inputSchema, resumeRequest(), fresh(), request(), Selection (+11 more)

### Community 88 - "NSObject"
Cohesion: 0.17
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "ref_node_child_process"
Cohesion: 0.15
Nodes (11): all, changes, sha, foregroundMode(), blockedModes, Host, launcher(), terminalBaseline() (+3 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 94 - "UnassignedPage"
Cohesion: 0.29
Nodes (3): Item, UnassignedPage, .caution

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 99 - "LessonPanelButton"
Cohesion: 0.16
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "mcp/serve.ts"
Cohesion: 0.13
Nodes (19): names, refusal(), registration(), empty, progressTools, receipt, text, desktopSignal() (+11 more)

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 104 - "lessonCommand"
Cohesion: 0.80
Nodes (6): lessonCommand(), accept(), cancel(), display(), finish(), write()

### Community 108 - "pilot.ts"
Cohesion: 0.24
Nodes (9): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+1 more)

### Community 109 - "conversation"
Cohesion: 0.54
Nodes (8): stamp(), conversation(), call(), close(), context(), observe(), transaction(), offer()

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
  These have ≤1 connection - possible missing edges. (Counts symbols only; 561 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `Correction`, `LessonPanelLayout`, `LessonWorkspace`, `UnassignedExchange`, `.place`, `LessonMeasurement`, `LessonPanelActions`, `.fields`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _120 weakly-connected nodes found - possible missing edges._
- **Should `projects/learning.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11236802413273002 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelController` connect `LessonPanelController` to `NSObject`, `LessonWorkspace`, `LessonMeasurement`, `LessonPanelActions`, `AppKit`, `LessonPanelText`, `.fields`, `LessonPanelInput`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10609756097560975 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `Folder`, `.fields`, `UnassignedExchange`, `DesktopSettings`, `.request`, `Dashboard`, `AppKit`, `NSObject`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._