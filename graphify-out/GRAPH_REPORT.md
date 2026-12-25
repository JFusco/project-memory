# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 360 files · ~125,509 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2505 nodes · 7698 edges · 116 communities (89 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 403 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4950164a`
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
- digest
- draft.ts
- dashboard.ts
- validate_pr_body.cjs
- build-review.sh
- check-discovery.mjs
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- cli.ts
- Dashboard
- contract.ts
- pages.js
- navigation.js
- inventoryGit
- transitions.js
- AppKit
- access
- Dashboard
- identity.ts
- desktop-review.ts
- learningEpoch
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- Policy
- client-details.js
- setup-capabilities.ts
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- proposal-protocol.ts
- filters.js
- LessonReceipt
- DesktopSettings
- read
- suggestion.ts
- validTurn
- .init
- Foundation
- Activity
- integer
- LessonPanelLayout
- lessons.js
- LessonPanelText
- matches.ts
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
- UnassignedPage
- eligible.ts
- client-setup.mjs
- LessonWorkspace
- inbox.js
- UnassignedExchange
- summaries.ts
- agents/connection.ts
- DesktopEnrollment
- ref_node_child_process
- .permits
- LocalWebView
- publish-refresh.cjs
- Surface
- demo.mjs
- serveResume
- Problem
- NSObject
- desktop-queue.ts
- .installation
- proposal-stream.ts
- connection-diagnostics.js
- serveSuggestions
- detail-html.cjs
- lessonCommand
- validate_wiki_pr_body.cjs
- compile-styles.mjs
- visit
- LessonPanelButton
- Selection
- components.js
- Panel
- projects.js
- segments.js
- lesson-section.js
- attempt.ts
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
3. `digest()` - 79 edges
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
- `updateDocs()` --calls--> `setupCapabilities()`  [EXTRACTED]
  scripts/client-setup.mjs → server/agents/setup-capabilities.ts
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (116 total, 27 thin omitted)

### Community 0 - "compatibility.ts"
Cohesion: 0.27
Nodes (14): key(), setPermission(), catalog(), checkCompatibility(), supportedLayouts(), draftVariants(), hasDiscoveryLayout(), initializeDiscovery() (+6 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.10
Nodes (8): ProposalEnrollment, ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.10
Nodes (7): ConnectionDiagnostics, Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.22
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+19 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (17): GrokPrompt, LessonPeer, Launch, Mode, confirmation, desktop, proposals, recall (+9 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "Bridge"
Cohesion: 0.15
Nodes (4): Bridge, .enrollmentSelection, .mayEnroll, WebKit

### Community 7 - "digest"
Cohesion: 0.09
Nodes (56): lessonInspection(), inspect(), projectPage(), panelChoice(), lessonSelection(), failures, reviewOnMac(), Correction (+48 more)

### Community 8 - "draft.ts"
Cohesion: 0.08
Nodes (47): decision(), Display, Host, Offer, reviewUnassigned(), fresh(), Selection, DraftScope (+39 more)

### Community 9 - "dashboard.ts"
Cohesion: 0.14
Nodes (25): permissionSummary(), Recipient, recipients, clientActivity(), display(), projectRecords(), eligible, searchTerms() (+17 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.12
Nodes (40): proposalSender(), clients, connectionDiagnostics(), desktop(), row(), terminal(), authority(), connectionStatus() (+32 more)

### Community 14 - "UnassignedView"
Cohesion: 0.07
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "cli.ts"
Cohesion: 0.13
Nodes (39): isReview(), terminalBaseline(), isProposal(), approve(), clear(), ownerGone(), evidence(), note() (+31 more)

### Community 19 - "contract.ts"
Cohesion: 0.10
Nodes (18): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+10 more)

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

### Community 24 - "AppKit"
Cohesion: 0.11
Nodes (3): AppKit, LessonPanelLayout, render()

### Community 25 - "access"
Cohesion: 0.09
Nodes (50): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+42 more)

### Community 27 - "identity.ts"
Cohesion: 0.08
Nodes (35): choice(), macPanel(), reviewPanel(), windowPath, claude, desktopHost(), Action, desktopReview() (+27 more)

### Community 28 - "desktop-review.ts"
Cohesion: 0.11
Nodes (56): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+48 more)

### Community 29 - "learningEpoch"
Cohesion: 0.20
Nodes (26): attested(), submitProposal(), expected(), confirmedWriters(), current(), verify(), Scope, learningEpoch() (+18 more)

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

### Community 36 - "Policy"
Cohesion: 0.14
Nodes (20): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+12 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "setup-capabilities.ts"
Cohesion: 0.15
Nodes (17): configurationIdentity(), fingerprint(), parent(), version(), checkSetupCapabilities(), desktop, editor, guide (+9 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "proposal-protocol.ts"
Cohesion: 0.18
Nodes (18): inventoryHint, decode(), Fields, only(), proposalFrames(), record(), requestId(), capabilities() (+10 more)

### Community 46 - "LessonReceipt"
Cohesion: 0.19
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 47 - "DesktopSettings"
Cohesion: 0.12
Nodes (4): DesktopSettings, .active, .visible, DesktopSettingsView

### Community 48 - "read"
Cohesion: 0.13
Nodes (32): approved(), confirmGrok(), proposalSession(), assertion(), execute(), verify(), confirmSubmission(), snapshot() (+24 more)

### Community 49 - "suggestion.ts"
Cohesion: 0.19
Nodes (12): draftSchema, desktopCall(), desktopDraft, WorkspaceFilter, argumentsForSuggestion(), fieldError, instructions, properties (+4 more)

### Community 50 - "validTurn"
Cohesion: 0.05
Nodes (70): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+62 more)

### Community 52 - "Foundation"
Cohesion: 0.20
Nodes (3): Darwin, Foundation, Security

### Community 54 - "integer"
Cohesion: 0.17
Nodes (4): Lessons, flag(), integer(), Reply

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.07
Nodes (7): LessonPanelPath, LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "matches.ts"
Cohesion: 0.35
Nodes (7): compare(), Signal, origin(), Earlier, Rule, ruleIdentity(), Target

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
Cohesion: 0.16
Nodes (6): CryptoKit, ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.07
Nodes (8): LessonPanelLayout, LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "validate.ts"
Cohesion: 0.27
Nodes (17): lessonCall(), run(), attemptKey(), recordCandidate(), Observation, Source, source(), draftProposal() (+9 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.11
Nodes (4): LessonPanelController, .editors, .remaining, LessonPanelActions

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "UnassignedPage"
Cohesion: 0.29
Nodes (3): Item, UnassignedPage, .caution

### Community 72 - "eligible.ts"
Cohesion: 0.19
Nodes (20): reader(), localHints(), recall(), retained(), Selection, Card, eligible(), Project (+12 more)

### Community 73 - "client-setup.mjs"
Cohesion: 0.40
Nodes (8): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged()

### Community 75 - "inbox.js"
Cohesion: 0.16
Nodes (13): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonHeader(), lessonPane(), lessons(), lessonWelcome() (+5 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "summaries.ts"
Cohesion: 0.16
Nodes (18): lessonChanges(), time(), checkoutName(), lessonCheckouts(), recordProof(), retainedReports, retainedWhere, lessonSummaries() (+10 more)

### Community 78 - "agents/connection.ts"
Cohesion: 0.08
Nodes (56): stamp(), Launch, Peer, Verify, Approval, connect(), check(), disconnect() (+48 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.05
Nodes (42): Action, enable, requalify, reset, revoke, Capacity, available, combined (+34 more)

### Community 80 - "ref_node_child_process"
Cohesion: 0.16
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 86 - "serveResume"
Cohesion: 0.32
Nodes (5): ReviewConnection, serveResume(), disconnect(), release(), send()

### Community 87 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 88 - "NSObject"
Cohesion: 0.17
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "desktop-queue.ts"
Cohesion: 0.08
Nodes (49): skill, isolatedHome(), defaultHome(), owned(), storage(), verify(), setupSelection(), checkDurability() (+41 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 91 - "proposal-stream.ts"
Cohesion: 0.33
Nodes (5): execute(), cancel(), dispatch(), input, output

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 93 - "serveSuggestions"
Cohesion: 0.62
Nodes (7): hintContent(), serveSuggestions(), connected(), disconnect(), drain(), read(), send()

### Community 94 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 95 - "lessonCommand"
Cohesion: 0.80
Nodes (6): lessonCommand(), accept(), cancel(), display(), finish(), write()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 99 - "LessonPanelButton"
Cohesion: 0.16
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

### Community 111 - "attempt.ts"
Cohesion: 0.13
Nodes (18): Guidance, attempt(), close(), finish(), method(), Notice, Probe, Sample (+10 more)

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
Cohesion: 0.22
Nodes (12): approvalDirectory(), PanelItem, authorizedLessonHost(), accept(), live(), present(), { raw, cancelled, deadline, host }, Action (+4 more)

## Knowledge Gaps
- **120 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+115 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 583 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `LessonWorkspace`, `UnassignedExchange`, `DesktopEnrollment`, `LessonPanelLayout`, `AppKit`, `.fields`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _120 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.1048780487804878 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `Folder`, `.fields`, `UnassignedExchange`, `DesktopSettings`, `.request`, `Dashboard`, `AppKit`, `NSObject`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.10344827586206896 - nodes in this community are weakly interconnected._
- **Why does `AppKit` connect `AppKit` to `ProposalSettings`, `LessonPanelSurface`, `Folder`, `Bridge`, `Panel`, `LessonWorkspace`, `UnassignedExchange`, `UnassignedView`, `DesktopEnrollment`, `DesktopSettings`, `NSObject`, `LessonPanelText`, `.fields`, `LessonPanelPicker`, `LocalAssets`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.05228105228105228 - nodes in this community are weakly interconnected._