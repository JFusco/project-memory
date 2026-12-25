# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 358 files · ~124,190 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2486 nodes · 7618 edges · 126 communities (95 shown, 31 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 401 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `17cd7ccb`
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
- access
- validTurn
- observe.ts
- validate_pr_body.cjs
- build-review.sh
- check-discovery.mjs
- learningEpoch
- UnassignedView
- add-client.js
- hook.ts
- Dashboard
- contract.ts
- pages.js
- navigation.js
- inventoryGit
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
- baseline/review.ts
- DesktopSettings
- proposals.ts
- desktop-resume.ts
- identity.ts
- .init
- Foundation
- Activity
- integer
- policy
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
- proposal-command.ts
- LessonReceipt
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- summaries.ts
- reply.ts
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
- filter.ts
- validate_wiki_pr_body.cjs
- digest
- .place
- LessonPanelButton
- Correction
- Selection
- components.js
- serveResume
- Panel
- projects.js
- segments.js
- desktopPilot
- matches.ts
- lesson-section.js
- attempt.ts
- handoffs/drafts.ts
- lesson-directory.js
- WindowProjects
- LessonPanelActions
- check-codex.mjs
- matrix.js
- compile-styles.mjs
- eligible.ts
- demo.mjs
- detail-html.cjs
- LocalAssets
- lesson-command.ts
- .init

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
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (126 total, 31 thin omitted)

### Community 0 - "compatibility.ts"
Cohesion: 0.31
Nodes (11): key(), setPermission(), catalog(), supportedLayouts(), hasDiscoveryLayout(), initializeDiscovery(), initializeLearning(), capabilities() (+3 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.10
Nodes (8): ProposalEnrollment, ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.15
Nodes (6): Enrollment, desktop, diagnostics, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.22
Nodes (26): checkpoint(), details(), correct(), claim(), current(), resume(), save(), saveFor() (+18 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (17): GrokPrompt, LessonPeer, Launch, Mode, confirmation, desktop, proposals, recall (+9 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "Bridge"
Cohesion: 0.15
Nodes (4): Bridge, .enrollmentSelection, .mayEnroll, WebKit

### Community 7 - "access"
Cohesion: 0.19
Nodes (26): owner(), resumeFor(), choose(), reviewReference(), connection(), localReview(), available(), close() (+18 more)

### Community 8 - "validTurn"
Cohesion: 0.09
Nodes (37): dynamicTools(), names, refusal(), registration(), validTurn(), empty, progressTools, receipt (+29 more)

### Community 9 - "observe.ts"
Cohesion: 0.12
Nodes (24): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+16 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 13 - "learningEpoch"
Cohesion: 0.11
Nodes (51): approved(), proposalSender(), checkoutIdentity(), confirmedWriters(), current(), verify(), Scope, clients (+43 more)

### Community 14 - "UnassignedView"
Cohesion: 0.11
Nodes (10): DraftRows, .isFlipped, Focus, back, next, previous, refresh, UnassignedView (+2 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "hook.ts"
Cohesion: 0.11
Nodes (19): claude, reminderOption(), codex, args, autoSettings(), configuration(), file, settings() (+11 more)

### Community 19 - "contract.ts"
Cohesion: 0.11
Nodes (17): engine, names, parts, require, source, compile(), compiler(), Field (+9 more)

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
Cohesion: 0.13
Nodes (3): AppKit, QuartzCore, render()

### Community 25 - "dashboard.ts"
Cohesion: 0.15
Nodes (26): fields(), defaultHome(), permissionSummary(), recipients, clientActivity(), display(), projectRecords(), eligible (+18 more)

### Community 27 - "validate.ts"
Cohesion: 0.25
Nodes (15): DraftProposal, localHints(), recall(), retained(), Selection, readShare(), draftProposal(), empty (+7 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.17
Nodes (34): Decision, saveUnassigned(), connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection() (+26 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.24
Nodes (19): checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), localPair() (+11 more)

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
Cohesion: 0.12
Nodes (25): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+17 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "setup-capabilities.ts"
Cohesion: 0.15
Nodes (18): code(), instructions(), replace(), summary(), tools(), updateDocs(), publish(), unchanged() (+10 more)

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
Cohesion: 0.12
Nodes (38): stamp(), Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect() (+30 more)

### Community 46 - "baseline/review.ts"
Cohesion: 0.33
Nodes (13): approve(), evidence(), note(), section(), sections, readBaseline(), pending(), refresh() (+5 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.12
Nodes (4): DesktopSettings, .active, .visible, DesktopSettingsView

### Community 48 - "proposals.ts"
Cohesion: 0.23
Nodes (13): hintContent(), inventoryHint, decode(), proposalFrames(), ProposalMode, ProposalReply, serveSuggestions(), connected() (+5 more)

### Community 49 - "desktop-resume.ts"
Cohesion: 0.16
Nodes (16): desktopHost(), Action, progress(), close(), fresh(), live(), request(), address() (+8 more)

### Community 50 - "identity.ts"
Cohesion: 0.16
Nodes (22): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+14 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 54 - "integer"
Cohesion: 0.17
Nodes (4): Lessons, flag(), integer(), Reply

### Community 55 - "policy"
Cohesion: 0.37
Nodes (9): viewBaseline(), disable(), clearGrants(), Recipient, Policy, policy(), projects(), request() (+1 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.07
Nodes (7): LessonPanelPath, LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "desktop-review.ts"
Cohesion: 0.19
Nodes (23): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+15 more)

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
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "lessons/source.ts"
Cohesion: 0.41
Nodes (11): lessonCall(), run(), attemptKey(), recordCandidate(), Observation, Source, source(), observation() (+3 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.14
Nodes (4): LessonPanelController, .editors, .hasChanges, .remaining

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 71 - "proposal-command.ts"
Cohesion: 0.33
Nodes (7): approvalDirectory(), authorizedLessonHost(), Action, actions, exchange(), proposalCommand(), proposalExchange()

### Community 72 - "LessonReceipt"
Cohesion: 0.14
Nodes (10): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting (+2 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.14
Nodes (24): draftSchema, desktopCall(), desktopDraft, WorkspaceFilter, Fields, only(), record(), requestId() (+16 more)

### Community 75 - "inbox.js"
Cohesion: 0.16
Nodes (13): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonHeader(), lessonPane(), lessons(), lessonWelcome() (+5 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "summaries.ts"
Cohesion: 0.28
Nodes (11): lessonChanges(), time(), recordProof(), retainedReports, retainedWhere, lessonSummaries(), prose(), timestamp() (+3 more)

### Community 78 - "reply.ts"
Cohesion: 0.36
Nodes (9): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+1 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.05
Nodes (42): Action, enable, requalify, reset, revoke, Capacity, available, combined (+34 more)

### Community 80 - "ref_node_child_process"
Cohesion: 0.15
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

### Community 85 - "cli.ts"
Cohesion: 0.13
Nodes (22): choice(), macPanel(), reviewPanel(), windowPath, desktopReview(), isReview(), terminalBaseline(), manual() (+14 more)

### Community 86 - "read"
Cohesion: 0.14
Nodes (27): confirmGrok(), proposalSession(), assertion(), execute(), verify(), confirmSubmission(), snapshot(), SubmissionPreview (+19 more)

### Community 88 - "NSObject"
Cohesion: 0.17
Nodes (3): GrokApplication, OpenDashboard, Request

### Community 89 - "ref_node_path"
Cohesion: 0.09
Nodes (38): verify(), visit(), skill, configurationIdentity(), fingerprint(), parent(), version(), fingerprint() (+30 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "connection-diagnostics.js"
Cohesion: 0.33
Nodes (8): connectionRow(), connectionStatusBody(), connectionStep(), diagnosticRoutes, draftPresence, lessonApprovals, readConnections(), validConnection()

### Community 94 - "UnassignedPage"
Cohesion: 0.29
Nodes (3): Item, UnassignedPage, .caution

### Community 95 - "filter.ts"
Cohesion: 0.40
Nodes (7): checkoutName(), lessonCheckouts(), clean(), hasCredentialAssignment(), digest(), pairedLessons(), current()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "digest"
Cohesion: 0.05
Nodes (112): lessonInspection(), inspect(), projectPage(), panelChoice(), lessonSelection(), failures, reviewOnMac(), decision() (+104 more)

### Community 99 - "LessonPanelButton"
Cohesion: 0.18
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "Correction"
Cohesion: 0.22
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 104 - "serveResume"
Cohesion: 0.32
Nodes (5): ReviewConnection, serveResume(), disconnect(), release(), send()

### Community 105 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 106 - "projects.js"
Cohesion: 0.27
Nodes (12): comparison(), digits, eventKinds, eventLabels, folderName(), mix(), namedRows(), number() (+4 more)

### Community 108 - "desktopPilot"
Cohesion: 0.25
Nodes (8): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation(), Link, Totals

### Community 109 - "matches.ts"
Cohesion: 0.29
Nodes (9): compare(), Signal, origin(), Earlier, matches(), Rule, ruleIdentity(), Target (+1 more)

### Community 111 - "attempt.ts"
Cohesion: 0.13
Nodes (18): Guidance, attempt(), close(), finish(), method(), Notice, Probe, Sample (+10 more)

### Community 112 - "handoffs/drafts.ts"
Cohesion: 0.62
Nodes (5): stageDraft(), enableLocalDrafts(), hasDrafts(), initializeDrafts(), pruneDrafts()

### Community 117 - "check-codex.mjs"
Cohesion: 0.29
Nodes (8): check(), checkCodex(), settings(), supported, discover(), receive(), send(), matches()

### Community 120 - "matrix.js"
Cohesion: 0.43
Nodes (5): age(), matrix(), observation(), sourceHeading(), sourcesOnFile

### Community 123 - "eligible.ts"
Cohesion: 0.29
Nodes (12): reader(), Card, eligible(), Project, Proposal, withSource(), approveShare(), decision() (+4 more)

### Community 124 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 126 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 129 - "lesson-command.ts"
Cohesion: 0.22
Nodes (11): lessonCommand(), accept(), cancel(), display(), finish(), write(), execute(), cancel() (+3 more)

## Knowledge Gaps
- **120 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+115 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 579 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Correction`, `Selection`, `LessonPanelLayout`, `LessonWorkspace`, `UnassignedExchange`, `DesktopEnrollment`, `LessonPanelActions`, `.fields`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _120 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10336817653890824 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `LessonChannel`, `Folder`, `.fields`, `UnassignedExchange`, `DesktopSettings`, `Dashboard`, `AppKit`, `NSObject`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.14624505928853754 - nodes in this community are weakly interconnected._
- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalSettings`, `LessonReceipt`, `UnassignedExchange`, `DesktopSettings`, `.request`, `DesktopEnrollment`, `Foundation`, `UnassignedReview`, `.read`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.05228105228105228 - nodes in this community are weakly interconnected._