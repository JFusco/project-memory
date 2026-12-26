# Graph Report - project-memory  (2026-12-26)

## Corpus Check
- 379 files · ~133,365 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2653 nodes · 8194 edges · 123 communities (96 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 433 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4613e40a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- LessonPair
- ProposalSettings
- LessonChannel
- access.ts
- .main
- publish-refresh.cjs
- Bridge
- digest
- inventoryGit
- filter.ts
- validate_pr_body.cjs
- build-review.sh
- check-discovery.mjs
- learningEpoch
- UnassignedView
- add-client.js
- LessonReceipt
- cli.ts
- Dashboard
- contract.ts
- pages.js
- navigation.js
- proposal-protocol.ts
- transitions.js
- desktop-review.ts
- access
- Dashboard
- identity
- desktop-enrollment.ts
- desktop-resume.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- .handle
- client-details.js
- setup-capabilities.ts
- Equatable
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- .place
- filters.js
- NSObject
- DesktopSettings
- LessonPanelField
- compatibility.ts
- pilot.ts
- .init
- Foundation
- .verify
- integer
- LessonPanelActions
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
- validate.ts
- LessonPanelController
- GrokCandidate
- Reader
- SwipeNavigation
- eligible.ts
- client-setup.mjs
- LessonWorkspace
- inbox.js
- UnassignedExchange
- summaries.ts
- grants.ts
- DesktopEnrollment
- ref_node_child_process
- .permits
- LocalWebView
- journey.js
- Surface
- identity.ts
- Correction
- Folder
- demo.mjs
- .validItem
- .installation
- proposal-command.ts
- connection-diagnostics.js
- SwipeFeedback
- save-proposal.ts
- Problem
- validate_wiki_pr_body.cjs
- compile-styles.mjs
- Panel
- LessonPanelButton
- LessonPanelPath
- remembered.js
- Selection
- proposal-stream.ts
- serveSuggestions
- AppKit
- projects.js
- segments.js
- lesson-section.js
- attempt.ts
- tools.ts
- lesson-directory.js
- WindowProjects
- architecture.mjs
- check-codex.mjs
- lessons/source.ts
- matrix.js
- .read
- desktop-queue.ts
- setup-preview.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 83 edges
3. `digest()` - 81 edges
4. `learningEpoch()` - 64 edges
5. `access()` - 58 edges
6. `LessonPanelInput` - 52 edges
7. `read()` - 51 edges
8. `fields()` - 48 edges
9. `policy()` - 46 edges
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

## Communities (123 total, 27 thin omitted)

### Community 0 - "LessonPair"
Cohesion: 0.19
Nodes (3): LessonPair, .valid, LessonPairs

### Community 1 - "ProposalSettings"
Cohesion: 0.12
Nodes (4): ProposalEnrollment, ProposalSettings, .report, .agents

### Community 2 - "LessonChannel"
Cohesion: 0.15
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.19
Nodes (31): observe(), record(), summarize(), checkpoint(), details(), correct(), claim(), current() (+23 more)

### Community 4 - ".main"
Cohesion: 0.08
Nodes (10): GrokPrompt, LessonPeer, Launch, Mode, confirmation, desktop, proposals, recall (+2 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (35): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+27 more)

### Community 6 - "Bridge"
Cohesion: 0.11
Nodes (4): Bridge, .enrollmentSelection, .mayEnroll, WebKit

### Community 7 - "digest"
Cohesion: 0.06
Nodes (110): lessonInspection(), inspect(), projectPage(), panelChoice(), PanelItem, lessonSelection(), failures, reviewOnMac() (+102 more)

### Community 8 - "inventoryGit"
Cohesion: 0.20
Nodes (18): testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining() (+10 more)

### Community 9 - "filter.ts"
Cohesion: 0.08
Nodes (45): evidence(), viewBaseline(), review(), countActivity(), lengthBand(), context(), cues, bands (+37 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 13 - "learningEpoch"
Cohesion: 0.05
Nodes (123): confirmGrok(), proposalSession(), assertion(), execute(), verify(), confirmSubmission(), snapshot(), SubmissionPreview (+115 more)

### Community 14 - "UnassignedView"
Cohesion: 0.10
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "LessonReceipt"
Cohesion: 0.08
Nodes (10): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting (+2 more)

### Community 17 - "cli.ts"
Cohesion: 0.09
Nodes (42): isReview(), terminal(), manual(), isProposal(), approve(), clear(), ownerGone(), note() (+34 more)

### Community 19 - "contract.ts"
Cohesion: 0.10
Nodes (20): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+12 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "proposal-protocol.ts"
Cohesion: 0.17
Nodes (20): desktopCall(), inventoryHint, decode(), Fields, only(), proposalFrames(), record(), requestId() (+12 more)

### Community 23 - "transitions.js"
Cohesion: 0.60
Nodes (4): canMove(), reduced, showMotion(), stopMotion()

### Community 24 - "desktop-review.ts"
Cohesion: 0.16
Nodes (29): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+21 more)

### Community 25 - "access"
Cohesion: 0.09
Nodes (64): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+56 more)

### Community 27 - "identity"
Cohesion: 0.11
Nodes (22): claude, draftReminder(), reminderOption(), codex, args, autoSettings(), configuration(), file (+14 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.22
Nodes (26): connectDesktop(), pin(), capacity(), fingerprint(), stage(), desktop(), manageDesktop(), apply() (+18 more)

### Community 29 - "desktop-resume.ts"
Cohesion: 0.16
Nodes (12): choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), Action, desktopReview(), ReviewConnection (+4 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.16
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.19
Nodes (12): environment(), sample(), check(), supported(), check(), checkGrok(), healthy(), output() (+4 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+3 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "setup-capabilities.ts"
Cohesion: 0.10
Nodes (19): clients, checkSetupCapabilities(), desktop, editor, guide, manual, review, tasks (+11 more)

### Community 39 - "Equatable"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.18
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 46 - "NSObject"
Cohesion: 0.15
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 47 - "DesktopSettings"
Cohesion: 0.13
Nodes (4): DesktopSettings, .active, .visible, DesktopSettingsView

### Community 48 - "LessonPanelField"
Cohesion: 0.15
Nodes (3): LessonPanelField, .grouped, .isFlipped

### Community 49 - "compatibility.ts"
Cohesion: 0.28
Nodes (13): catalog(), checkCompatibility(), supportedLayouts(), draftVariants(), initializeDiscovery(), enableLocalDrafts(), initializeDrafts(), initializeLearning() (+5 more)

### Community 50 - "pilot.ts"
Cohesion: 0.06
Nodes (65): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+57 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - ".verify"
Cohesion: 0.27
Nodes (3): LessonCountReader, Selection, .countLocations

### Community 54 - "integer"
Cohesion: 0.12
Nodes (6): Activity, .value, flag(), integer(), Reply, row

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.15
Nodes (3): LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "UnassignedPage"
Cohesion: 0.25
Nodes (4): Item, UnassignedPage, .caution, .emptyMessage

### Community 59 - ".fields"
Cohesion: 0.16
Nodes (3): GrokConfirmation, GrokPreview, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.12
Nodes (4): LessonPanelLayout, LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.10
Nodes (14): .guidance, .policy, LessonPanelInput, .category, .hintRecipients, .original, .pending, .revision (+6 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "validate.ts"
Cohesion: 0.20
Nodes (24): lessonCall(), run(), attemptKey(), recordCandidate(), compare(), Notice, localHints(), recall() (+16 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.13
Nodes (5): LessonPanelController, .editors, .hasChanges, .remaining, .values

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "SwipeNavigation"
Cohesion: 0.22
Nodes (3): NavigationWindow, SwipeNavigation, .available

### Community 72 - "eligible.ts"
Cohesion: 0.24
Nodes (14): recordProof(), Card, eligible(), Project, Proposal, withSource(), approveShare(), decision() (+6 more)

### Community 73 - "client-setup.mjs"
Cohesion: 0.36
Nodes (9): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged() (+1 more)

### Community 74 - "LessonWorkspace"
Cohesion: 0.09
Nodes (5): LessonWorkspace, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 75 - "inbox.js"
Cohesion: 0.16
Nodes (13): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonHeader(), lessonPane(), lessons(), lessonWelcome() (+5 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "summaries.ts"
Cohesion: 0.19
Nodes (16): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries(), prose() (+8 more)

### Community 78 - "grants.ts"
Cohesion: 0.20
Nodes (17): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+9 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.05
Nodes (42): Action, enable, requalify, reset, revoke, Capacity, available, combined (+34 more)

### Community 80 - "ref_node_child_process"
Cohesion: 0.15
Nodes (9): all, changes, sha, foregroundMode(), blockedModes, Host, launcher(), codexHost() (+1 more)

### Community 82 - "LocalWebView"
Cohesion: 0.12
Nodes (5): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "journey.js"
Cohesion: 0.26
Nodes (12): breadcrumbs(), destination(), finishJourney(), futureViews, moveDashboard(), navigationState(), pan, panRoom() (+4 more)

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "identity.ts"
Cohesion: 0.20
Nodes (18): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+10 more)

### Community 86 - "Correction"
Cohesion: 0.22
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 87 - "Folder"
Cohesion: 0.17
Nodes (7): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels

### Community 88 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 91 - "proposal-command.ts"
Cohesion: 0.18
Nodes (18): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), countOnMac() (+10 more)

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 94 - "save-proposal.ts"
Cohesion: 0.22
Nodes (8): destination, flat, grouped, note, properties, replacement, saveTools, text

### Community 95 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 98 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 99 - "LessonPanelButton"
Cohesion: 0.18
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "remembered.js"
Cohesion: 0.60
Nodes (3): pairValues(), refreshRemembered(), rememberedTable()

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "proposal-stream.ts"
Cohesion: 0.33
Nodes (5): execute(), cancel(), dispatch(), input, output

### Community 104 - "serveSuggestions"
Cohesion: 0.62
Nodes (7): hintContent(), serveSuggestions(), connected(), disconnect(), drain(), read(), send()

### Community 105 - "AppKit"
Cohesion: 0.12
Nodes (3): AppKit, QuartzCore, render()

### Community 106 - "projects.js"
Cohesion: 0.27
Nodes (12): comparison(), digits, eventKinds, eventLabels, folderName(), mix(), namedRows(), number() (+4 more)

### Community 110 - "lesson-section.js"
Cohesion: 0.60
Nodes (3): openDraftInbox(), showDesktopSection(), toggleDesktop()

### Community 111 - "attempt.ts"
Cohesion: 0.11
Nodes (19): consultation(), Link, attempt(), close(), finish(), method(), Probe, Sample (+11 more)

### Community 112 - "tools.ts"
Cohesion: 0.16
Nodes (11): empty, progressTools, receipt, text, desktopSignal(), signal, discoveryTools, manualTools (+3 more)

### Community 113 - "lesson-directory.js"
Cohesion: 0.43
Nodes (5): directoryBody(), filterDirectory(), readDirectory(), showDirectory(), showLessonTotals()

### Community 114 - "WindowProjects"
Cohesion: 0.17
Nodes (3): CaptureOverview, .entry, WindowProjects

### Community 117 - "check-codex.mjs"
Cohesion: 0.27
Nodes (9): check(), checkCodex(), settings(), supported, discover(), receive(), send(), matches() (+1 more)

### Community 119 - "lessons/source.ts"
Cohesion: 0.27
Nodes (11): Signal, origin(), Earlier, matches(), reader(), Rule, ruleIdentity(), Target (+3 more)

### Community 120 - "matrix.js"
Cohesion: 0.46
Nodes (6): age(), clientRows(), matrix(), observation(), sourceHeading(), sourcesOnFile

### Community 127 - "desktop-queue.ts"
Cohesion: 0.13
Nodes (34): skill, owned(), storage(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables (+26 more)

### Community 129 - "setup-preview.ts"
Cohesion: 0.35
Nodes (10): configurationIdentity(), fingerprint(), parent(), version(), scope(), setupPreview(), verify(), snapshot() (+2 more)

## Knowledge Gaps
- **124 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+119 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 615 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Folder` connect `Folder` to `ProposalSettings`, `.main`, `.handle`, `Selection`, `WindowProjects`, `.init`, `.verify`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _124 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.12310606060606061 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `AppKit`, `LessonWorkspace`, `UnassignedExchange`, `NSObject`, `DesktopSettings`, `LessonReceipt`, `Dashboard`, `Folder`, `.fields`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `AppKit`, `LessonWorkspace`, `.display`, `UnassignedExchange`, `DesktopEnrollment`, `Correction`, `LessonPanelActions`, `integer`, `.fields`, `LessonPanelPicker`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `.main` be split into smaller, more focused modules?**
  _Cohesion score 0.07617051013277429 - nodes in this community are weakly interconnected._