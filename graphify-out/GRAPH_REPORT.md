# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 349 files · ~121,583 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2438 nodes · 7498 edges · 104 communities (81 shown, 23 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 381 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1679af4c`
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
- agents/connection.ts
- validTurn
- learningEpoch
- validate_pr_body.cjs
- build-review.sh
- check-discovery.mjs
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- identity.ts
- Dashboard
- validate.ts
- pages.js
- navigation.js
- draft.ts
- transitions.js
- AppKit
- fields
- Dashboard
- proposal-roster.ts
- desktop-enrollment.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-codex.mjs
- activity.js
- local-review.ts
- client-details.js
- setup-capabilities.ts
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- dashboard.ts
- filters.js
- inbox/provenance.ts
- DesktopSettings
- setup-preview.ts
- desktop-resume.ts
- save-request.ts
- .init
- Foundation
- Activity
- integer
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
- reply.ts
- LessonPanelController
- GrokCandidate
- Reader
- lessonCommand
- LessonReceipt
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- demo.mjs
- DesktopEnrollment
- ref_node_child_process
- .permits
- LocalWebView
- Surface
- cli.ts
- reservationTimeout
- open
- NSObject
- ref_node_path
- .installation
- LessonPanelLayout
- connection-diagnostics.js
- .read
- UnassignedPage
- validate_wiki_pr_body.cjs
- LessonPanelButton
- mcp/serve.ts
- ProposalEnrollment
- lesson-selection.ts
- LocalAssets
- segments.js
- pilot.ts
- Panel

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

## Communities (104 total, 23 thin omitted)

### Community 0 - "access.ts"
Cohesion: 0.20
Nodes (18): stageDraft(), setLearning(), Binding, Connection, progressWriter(), catalog(), checkCompatibility(), supportedLayouts() (+10 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.11
Nodes (7): ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.15
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "Store"
Cohesion: 0.19
Nodes (30): observe(), record(), summarize(), checkpoint(), details(), correct(), claim(), current() (+22 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (16): GrokPrompt, LessonPeer, Mode, confirmation, desktop, proposals, recall, ProposalExchange (+8 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (35): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+27 more)

### Community 6 - "Bridge"
Cohesion: 0.15
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 7 - "agents/connection.ts"
Cohesion: 0.10
Nodes (47): Peer, Submission, terminal(), approved(), Approval, connect(), check(), disconnect() (+39 more)

### Community 8 - "validTurn"
Cohesion: 0.17
Nodes (25): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+17 more)

### Community 9 - "learningEpoch"
Cohesion: 0.13
Nodes (44): fresh(), inboxFull(), storedCard(), dismissGroup(), dismissProposal(), completeGroup(), consumeCopies(), Copy (+36 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.11
Nodes (45): currentContributors(), proposalSender(), checkoutIdentity(), confirmedWriters(), current(), verify(), Scope, clients (+37 more)

### Community 14 - "UnassignedView"
Cohesion: 0.09
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "identity.ts"
Cohesion: 0.12
Nodes (33): claude, draftReminder(), reminderOption(), codex, cursor, desktop, grok, hook() (+25 more)

### Community 19 - "validate.ts"
Cohesion: 0.05
Nodes (81): engine, names, parts, require, source, lessonCall(), attemptKey(), recordCandidate() (+73 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "draft.ts"
Cohesion: 0.09
Nodes (47): panelChoice(), decision(), Display, Host, Offer, Selection, Correction, DraftScope (+39 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.12
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "fields"
Cohesion: 0.09
Nodes (39): workflows, countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit (+31 more)

### Community 27 - "proposal-roster.ts"
Cohesion: 0.28
Nodes (16): owned(), storage(), checkSidecars(), stat(), storeFile(), verify(), checkLessonJournals(), checkReference() (+8 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.18
Nodes (32): connectDesktop(), pin(), capacity(), desktopPage(), projection(), snapshot(), desktopCard(), fingerprint() (+24 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.23
Nodes (19): checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), localPair(), Options (+11 more)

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
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "local-review.ts"
Cohesion: 0.16
Nodes (27): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+19 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "setup-capabilities.ts"
Cohesion: 0.09
Nodes (21): empty, progressTools, receipt, text, destination, flat, grouped, note (+13 more)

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
Cohesion: 0.11
Nodes (28): lessonChanges(), time(), retainedReports, retainedWhere, lessonSummaries(), prose(), timestamp(), title() (+20 more)

### Community 46 - "inbox/provenance.ts"
Cohesion: 0.28
Nodes (12): checksum(), Contributor, decode(), encode(), InventoryClaim, inventoryHintClaim, recordProvenance(), savedProvenance() (+4 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.10
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "setup-preview.ts"
Cohesion: 0.32
Nodes (11): configurationIdentity(), fingerprint(), parent(), version(), setupCapabilities(), scope(), setupPreview(), verify() (+3 more)

### Community 49 - "desktop-resume.ts"
Cohesion: 0.21
Nodes (7): desktopHost(), Action, ReviewConnection, serveResume(), disconnect(), release(), send()

### Community 50 - "save-request.ts"
Cohesion: 0.22
Nodes (11): saveProposal(), Address, Attempt, Frame, reply(), saveRequest(), abort(), close() (+3 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 54 - "integer"
Cohesion: 0.17
Nodes (4): Lessons, flag(), integer(), Reply

### Community 55 - "client-setup.mjs"
Cohesion: 0.40
Nodes (8): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged()

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.07
Nodes (7): LessonPanelPath, LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "read"
Cohesion: 0.20
Nodes (25): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+17 more)

### Community 59 - ".fields"
Cohesion: 0.15
Nodes (4): GrokConfirmation, GrokPreview, .values, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.07
Nodes (23): .hasChanges, Correction, check, distinct, fix, .index, .message, problem (+15 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.07
Nodes (8): LessonPanelLayout, LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "reply.ts"
Cohesion: 0.39
Nodes (8): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present()

### Community 68 - "LessonPanelController"
Cohesion: 0.10
Nodes (4): LessonPanelController, .editors, .remaining, LessonPanelActions

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "lessonCommand"
Cohesion: 0.80
Nodes (6): lessonCommand(), accept(), cancel(), display(), finish(), write()

### Community 72 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (58): execute(), cancel(), dispatch(), input, output, draftSchema, testDescriptor(), inventoryGit() (+50 more)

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
Cohesion: 0.05
Nodes (42): Action, enable, requalify, reset, revoke, Capacity, available, combined (+34 more)

### Community 80 - "ref_node_child_process"
Cohesion: 0.16
Nodes (9): all, changes, sha, foregroundMode(), blockedModes, Host, launcher(), codexHost() (+1 more)

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.10
Nodes (32): choice(), macPanel(), reviewPanel(), windowPath, desktopReview(), isReview(), args, autoSettings() (+24 more)

### Community 86 - "reservationTimeout"
Cohesion: 0.19
Nodes (22): confirmGrok(), proposalSession(), assertion(), execute(), confirmSubmission(), snapshot(), SubmissionPreview, connectConfirmedWriter() (+14 more)

### Community 87 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 88 - "NSObject"
Cohesion: 0.17
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "ref_node_path"
Cohesion: 0.09
Nodes (19): verify(), visit(), skill, input, web, approvalDirectory(), isolatedHome(), defaultHome() (+11 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 94 - "UnassignedPage"
Cohesion: 0.19
Nodes (4): .value, Item, UnassignedPage, .caution

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 99 - "LessonPanelButton"
Cohesion: 0.15
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "mcp/serve.ts"
Cohesion: 0.15
Nodes (17): dynamicTools(), names, refusal(), registration(), desktopSignal(), signal, observationSchema, signalSchema (+9 more)

### Community 102 - "ProposalEnrollment"
Cohesion: 0.17
Nodes (5): ProposalEnrollment, Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 104 - "lesson-selection.ts"
Cohesion: 0.12
Nodes (24): lessonInspection(), inspect(), projectPage(), PanelItem, authorizedLessonHost(), fingerprint(), lessonSelection(), accept() (+16 more)

### Community 108 - "pilot.ts"
Cohesion: 0.20
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+3 more)

### Community 113 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

## Knowledge Gaps
- **120 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+115 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 572 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelController` connect `LessonPanelController` to `.fields`, `LessonWorkspace`, `DesktopEnrollment`, `AppKit`, `LessonPanelText`, `NSObject`, `LessonPanelInput`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _120 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10810810810810811 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `ProposalEnrollment`, `LessonPanelLayout`, `LessonWorkspace`, `UnassignedExchange`, `DesktopEnrollment`, `.fields`, `UnassignedPage`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `Folder`, `ProposalEnrollment`, `.fields`, `UnassignedExchange`, `DesktopSettings`, `Dashboard`, `AppKit`, `NSObject`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.054414414414414414 - nodes in this community are weakly interconnected._