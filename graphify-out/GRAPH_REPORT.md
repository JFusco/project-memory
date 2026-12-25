# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 360 files · ~125,406 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2503 nodes · 7683 edges · 118 communities (90 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 403 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `07f7cb54`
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
- inbox/provenance.ts
- mcp/serve.ts
- dashboard.ts
- validate_pr_body.cjs
- build-review.sh
- demo.mjs
- learningEpoch
- UnassignedView
- add-client.js
- LessonReceipt
- identity
- Dashboard
- contract.ts
- pages.js
- navigation.js
- proposal-protocol.ts
- transitions.js
- AppKit
- access
- Dashboard
- desktop-resume.ts
- desktop-enrollment.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- ask/review.ts
- client-details.js
- ref_node_path
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- Identity
- filters.js
- .place
- DesktopSettings
- identity.ts
- save-request.ts
- pilot.ts
- .init
- Foundation
- Activity
- integer
- LessonPanelField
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
- lessons/source.ts
- LessonPanelController
- GrokCandidate
- Reader
- proposal-session.ts
- eligible.ts
- isolatedHome
- LessonWorkspace
- inbox.js
- UnassignedExchange
- validate.ts
- agents/connection.ts
- DesktopEnrollment
- ref_node_child_process
- .permits
- LocalWebView
- publish-refresh.cjs
- Surface
- setup-capabilities.ts
- LessonPanelActions
- conversation
- NSObject
- ref_node_fs
- .installation
- lessons/recall.ts
- connection-diagnostics.js
- Correction
- detail-html.cjs
- LessonPanelPath
- validate_wiki_pr_body.cjs
- compile-styles.mjs
- open
- LessonPanelButton
- Selection
- components.js
- Panel
- projects.js
- segments.js
- desktopPilot
- lesson-section.js
- conversation.ts
- lesson-directory.js
- WindowProjects
- check-codex.mjs
- matrix.js
- LocalAssets
- proposal-command.ts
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
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (118 total, 28 thin omitted)

### Community 0 - "compatibility.ts"
Cohesion: 0.27
Nodes (12): recordProof(), catalog(), supportedLayouts(), draftVariants(), initializeDiscovery(), enableLocalDrafts(), initializeDrafts(), initializeLearning() (+4 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.10
Nodes (8): ProposalEnrollment, ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.09
Nodes (7): ConnectionDiagnostics, Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.18
Nodes (32): countActivity(), observe(), record(), skip(), summarize(), checkpoint(), details(), correct() (+24 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (17): GrokPrompt, LessonPeer, Launch, Mode, confirmation, desktop, proposals, recall (+9 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "Bridge"
Cohesion: 0.15
Nodes (4): Bridge, .enrollmentSelection, .mayEnroll, WebKit

### Community 7 - "inbox/provenance.ts"
Cohesion: 0.06
Nodes (104): lessonInspection(), inspect(), projectPage(), panelChoice(), PanelItem, failures, reviewOnMac(), decision() (+96 more)

### Community 8 - "mcp/serve.ts"
Cohesion: 0.18
Nodes (15): dynamicTools(), names, refusal(), registration(), desktopSignal(), signal, learningInstructions, learningTools (+7 more)

### Community 9 - "dashboard.ts"
Cohesion: 0.09
Nodes (43): viewBaseline(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+35 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "demo.mjs"
Cohesion: 0.09
Nodes (19): handle, load(), loads, _meta, missing, request(), resolve(), draft (+11 more)

### Community 13 - "learningEpoch"
Cohesion: 0.10
Nodes (59): measurementBinding(), currentContributors(), proposalSender(), checkoutIdentity(), confirmedWriters(), current(), verify(), Scope (+51 more)

### Community 14 - "UnassignedView"
Cohesion: 0.08
Nodes (15): Item, UnassignedPage, .caution, UnassignedReview, .editing, DraftRows, .isFlipped, Focus (+7 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "LessonReceipt"
Cohesion: 0.09
Nodes (10): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting (+2 more)

### Community 17 - "identity"
Cohesion: 0.08
Nodes (47): claude, isReview(), codex, cursor, desktop, grok, terminal(), terminalBaseline() (+39 more)

### Community 19 - "contract.ts"
Cohesion: 0.10
Nodes (19): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+11 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (54): testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining() (+46 more)

### Community 23 - "transitions.js"
Cohesion: 0.60
Nodes (4): canMove(), reduced, showMotion(), stopMotion()

### Community 24 - "AppKit"
Cohesion: 0.12
Nodes (3): AppKit, QuartzCore, render()

### Community 25 - "access"
Cohesion: 0.23
Nodes (22): owner(), run(), retire(), localReview(), available(), close(), current(), select() (+14 more)

### Community 27 - "desktop-resume.ts"
Cohesion: 0.16
Nodes (12): choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), Action, desktopReview(), ReviewConnection (+4 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.17
Nodes (35): connectDesktop(), pin(), capacity(), desktopPage(), projection(), snapshot(), desktopCard(), fingerprint() (+27 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.23
Nodes (18): checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), Options (+10 more)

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
Cohesion: 0.21
Nodes (16): ask(), draftPanels(), Show, replacement(), savedTime(), taskMenu(), transfer(), resumeSaved() (+8 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "ref_node_path"
Cohesion: 0.14
Nodes (20): verify(), visit(), code(), instructions(), replace(), summary(), tools(), updateDocs() (+12 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.11
Nodes (15): Kind, directory, executable, file, Problem, invalid, missing, Resource (+7 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.18
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "Identity"
Cohesion: 0.17
Nodes (22): stageDraft(), title(), clearGrants(), key(), permission(), permissionSummary(), Recipient, setPermission() (+14 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.11
Nodes (4): DesktopSettings, .active, .visible, DesktopSettingsView

### Community 48 - "identity.ts"
Cohesion: 0.10
Nodes (32): draftReminder(), reminderOption(), Peer, Submission, terminal(), approved(), args, autoSettings() (+24 more)

### Community 49 - "save-request.ts"
Cohesion: 0.18
Nodes (14): Panel, saveProposal(), Address, Attempt, Frame, reply(), saveRequest(), abort() (+6 more)

### Community 50 - "pilot.ts"
Cohesion: 0.15
Nodes (28): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+20 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 54 - "integer"
Cohesion: 0.17
Nodes (4): Lessons, flag(), integer(), Reply

### Community 55 - "LessonPanelField"
Cohesion: 0.15
Nodes (3): LessonPanelField, .grouped, .isFlipped

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.15
Nodes (3): LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "desktop-review.ts"
Cohesion: 0.18
Nodes (26): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+18 more)

### Community 59 - ".fields"
Cohesion: 0.16
Nodes (3): GrokConfirmation, GrokPreview, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.12
Nodes (4): LessonPanelLayout, LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.09
Nodes (16): .hasChanges, .guidance, .policy, .index, LessonPanelInput, .category, .hintRecipients, .original (+8 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.07
Nodes (8): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top, LessonPanelLayout

### Community 67 - "lessons/source.ts"
Cohesion: 0.26
Nodes (16): lessonCall(), attemptKey(), recordCandidate(), compare(), Observation, origin(), Earlier, Rule (+8 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.14
Nodes (4): LessonPanelController, .editors, .remaining, .values

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "proposal-session.ts"
Cohesion: 0.25
Nodes (13): confirmGrok(), proposalSession(), assertion(), execute(), connectConfirmedWriter(), connectWriter(), contention(), writerConnection() (+5 more)

### Community 72 - "eligible.ts"
Cohesion: 0.29
Nodes (13): Card, eligible(), Project, Proposal, withSource(), readShare(), approveShare(), decision() (+5 more)

### Community 73 - "isolatedHome"
Cohesion: 0.19
Nodes (13): isolatedHome(), defaultHome(), verify(), dashboard(), failure(), dashboardRequest(), operations, Approval (+5 more)

### Community 75 - "inbox.js"
Cohesion: 0.16
Nodes (13): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonHeader(), lessonPane(), lessons(), lessonWelcome() (+5 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.23
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "validate.ts"
Cohesion: 0.14
Nodes (23): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries(), prose() (+15 more)

### Community 78 - "agents/connection.ts"
Cohesion: 0.12
Nodes (27): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+19 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.05
Nodes (42): Action, enable, requalify, reset, revoke, Capacity, available, combined (+34 more)

### Community 80 - "ref_node_child_process"
Cohesion: 0.16
Nodes (9): all, changes, sha, foregroundMode(), blockedModes, Host, launcher(), codexHost() (+1 more)

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "setup-capabilities.ts"
Cohesion: 0.09
Nodes (21): empty, progressTools, receipt, text, destination, flat, grouped, note (+13 more)

### Community 87 - "conversation"
Cohesion: 0.38
Nodes (11): stamp(), matches(), reader(), choose(), conversation(), call(), close(), context() (+3 more)

### Community 88 - "NSObject"
Cohesion: 0.17
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "ref_node_fs"
Cohesion: 0.22
Nodes (17): skill, owned(), storage(), checkSidecars(), stat(), storeFile(), verify(), checkLessonJournals() (+9 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 91 - "lessons/recall.ts"
Cohesion: 0.36
Nodes (7): Notice, localHints(), recall(), retained(), Selection, ancestor(), LessonHost

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 93 - "Correction"
Cohesion: 0.25
Nodes (7): Correction, check, distinct, fix, .message, problem, substantive

### Community 94 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 98 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 99 - "LessonPanelButton"
Cohesion: 0.18
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 105 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 106 - "projects.js"
Cohesion: 0.27
Nodes (12): comparison(), digits, eventKinds, eventLabels, folderName(), mix(), namedRows(), number() (+4 more)

### Community 108 - "desktopPilot"
Cohesion: 0.39
Nodes (6): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation()

### Community 111 - "conversation.ts"
Cohesion: 0.11
Nodes (22): Guidance, Signal, attempt(), close(), finish(), method(), Probe, Sample (+14 more)

### Community 113 - "lesson-directory.js"
Cohesion: 0.50
Nodes (3): directoryBody(), readDirectory(), showLessonTotals()

### Community 117 - "check-codex.mjs"
Cohesion: 0.29
Nodes (8): check(), checkCodex(), settings(), supported, discover(), receive(), send(), matches()

### Community 120 - "matrix.js"
Cohesion: 0.43
Nodes (5): age(), matrix(), observation(), sourceHeading(), sourcesOnFile

### Community 129 - "proposal-command.ts"
Cohesion: 0.12
Nodes (21): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost() (+13 more)

## Knowledge Gaps
- **120 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+115 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 583 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `LessonWorkspace`, `UnassignedExchange`, `DesktopEnrollment`, `LessonPanelActions`, `AppKit`, `.fields`, `LessonPanelPicker`, `Correction`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _120 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10336817653890824 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `Folder`, `.fields`, `UnassignedExchange`, `DesktopSettings`, `Dashboard`, `AppKit`, `NSObject`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.0928030303030303 - nodes in this community are weakly interconnected._
- **Why does `AppKit` connect `AppKit` to `ProposalSettings`, `LessonPanelSurface`, `Folder`, `Bridge`, `Panel`, `UnassignedExchange`, `LocalAssets`, `.place`, `DesktopEnrollment`, `DesktopSettings`, `UnassignedView`, `LessonPanelField`, `NSObject`, `.fields`, `LessonPanelPicker`, `LessonPanelPath`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.05228105228105228 - nodes in this community are weakly interconnected._