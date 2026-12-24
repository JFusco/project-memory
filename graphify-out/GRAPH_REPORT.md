# Graph Report - project-memory  (2026-12-24)

## Corpus Check
- 327 files · ~110,382 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2242 nodes · 6849 edges · 112 communities (85 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 341 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `77def200`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- summaries.ts
- ProposalSettings
- LessonChannel
- Store
- Folder
- refresh.cjs
- store/read.ts
- lessons/source.ts
- ref_node_child_process
- attempt.ts
- validate_pr_body.cjs
- build-review.sh
- digest
- proposal-registry.ts
- UnassignedView
- add-client.js
- codex/terminal.ts
- fields
- Dashboard
- validate.ts
- pages.js
- navigation.js
- desktop-enrollment.ts
- transitions.js
- AppKit
- LocalWebView
- Dashboard
- eligible.ts
- desktop-queue.ts
- compile-styles.mjs
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- identity.ts
- client-details.js
- ref_node_path
- SignedInstallation
- confirmed-writers.ts
- install-dashboard.sh
- LessonLocation
- pilot.ts
- filters.js
- desktop-resume.ts
- DesktopSettings
- .request
- demo.mjs
- LessonReceipt
- .init
- Foundation
- proposal-command.ts
- Bridge
- LessonMeasurement
- lessons.js
- LessonPanelText
- access.ts
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelSurface
- sessions/connection.ts
- LessonPanelController
- save-request.ts
- agents/connection.ts
- .installation
- isolatedHome
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- .exchange
- hook.ts
- draft.ts
- DesktopEnrollment
- read
- .permits
- scope.ts
- publish-refresh.cjs
- Surface
- cli.ts
- dashboard.ts
- lessons/recall.ts
- components.js
- UnassignedPage
- CodexDesktopInstallation
- DesktopSettingsView
- matches.ts
- check-codex.mjs
- learningEpoch
- validate_wiki_pr_body.cjs
- NSObject
- ProposalEnrollment
- LessonPanelButton
- detail-html.cjs
- State
- Panel
- readRoster
- Capacity
- segments.js
- DesktopEnrollment.Action
- lessonCommand

## God Nodes (most connected - your core abstractions)
1. `identity()` - 79 edges
2. `digest()` - 76 edges
3. `Store` - 74 edges
4. `learningEpoch()` - 51 edges
5. `access()` - 47 edges
6. `policy()` - 44 edges
7. `LessonPanelInput` - 42 edges
8. `fields()` - 39 edges
9. `read()` - 37 edges
10. `Identity` - 35 edges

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

## Communities (112 total, 27 thin omitted)

### Community 0 - "summaries.ts"
Cohesion: 0.30
Nodes (10): checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries(), prose(), timestamp(), digest() (+2 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.11
Nodes (8): ProposalSettings, .live, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.18
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "Store"
Cohesion: 0.23
Nodes (26): checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor(), save() (+18 more)

### Community 4 - "Folder"
Cohesion: 0.13
Nodes (10): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+2 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "store/read.ts"
Cohesion: 0.31
Nodes (9): catalog(), checkCompatibility(), supportedLayouts(), initializeProvenance(), capabilities(), Snapshot, ensureSkipCounts(), initialize() (+1 more)

### Community 7 - "lessons/source.ts"
Cohesion: 0.35
Nodes (13): lessonCall(), run(), attemptKey(), recordCandidate(), Observation, Source, source(), observation() (+5 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.17
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "attempt.ts"
Cohesion: 0.15
Nodes (16): attempt(), close(), finish(), method(), Probe, Sample, Selection, used (+8 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "digest"
Cohesion: 0.12
Nodes (37): lessonInspection(), inspect(), projectPage(), panelChoice(), lessonSelection(), failures, reviewOnMac(), Correction (+29 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.13
Nodes (40): connectWriter(), bind(), select(), contention(), proposalSender(), checkoutIdentity(), confirmedWriters(), current() (+32 more)

### Community 14 - "UnassignedView"
Cohesion: 0.10
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "codex/terminal.ts"
Cohesion: 0.09
Nodes (36): dynamicTools(), names, refusal(), registration(), validTurn(), Frame, inputSchema, resumeRequest() (+28 more)

### Community 17 - "fields"
Cohesion: 0.24
Nodes (20): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+12 more)

### Community 19 - "validate.ts"
Cohesion: 0.10
Nodes (21): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+13 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "desktop-enrollment.ts"
Cohesion: 0.18
Nodes (31): connectDesktop(), pin(), capacity(), desktopPage(), projection(), snapshot(), desktopCard(), fingerprint() (+23 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.12
Nodes (3): AppKit, render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 27 - "eligible.ts"
Cohesion: 0.22
Nodes (17): recordProof(), Card, eligible(), Project, Proposal, withSource(), readShare(), approveShare() (+9 more)

### Community 28 - "desktop-queue.ts"
Cohesion: 0.25
Nodes (18): reservationTimeout(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), localPair() (+10 more)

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
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "identity.ts"
Cohesion: 0.16
Nodes (20): ask(), Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved(), reviewSave() (+12 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "ref_node_path"
Cohesion: 0.15
Nodes (21): verify(), visit(), skill, owned(), storage(), checkSidecars(), stat(), storeFile() (+13 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "confirmed-writers.ts"
Cohesion: 0.21
Nodes (20): attested(), ProposalHost, submitProposal(), expected(), Scope, checkoutRevision(), ProposalRecipient, recipientKey() (+12 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "pilot.ts"
Cohesion: 0.12
Nodes (24): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+16 more)

### Community 46 - "desktop-resume.ts"
Cohesion: 0.13
Nodes (16): demo, choice(), macPanel(), reviewPanel(), windowPath, Panel, desktopHost(), desktopReview() (+8 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.18
Nodes (4): DesktopSettings, .active, .visible, .entry

### Community 49 - "demo.mjs"
Cohesion: 0.09
Nodes (19): handle, load(), loads, _meta, missing, request(), resolve(), draft (+11 more)

### Community 50 - "LessonReceipt"
Cohesion: 0.16
Nodes (9): .selection, DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy (+1 more)

### Community 52 - "Foundation"
Cohesion: 0.12
Nodes (7): CryptoKit, Darwin, Foundation, InstallationError, recoveryRequired, refused, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.17
Nodes (15): approvalDirectory(), PanelItem, authorizedLessonHost(), accept(), live(), present(), { raw, cancelled, deadline, host }, Action (+7 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 55 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.05
Nodes (20): .values, LessonPanelPath, LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas (+12 more)

### Community 58 - "access.ts"
Cohesion: 0.13
Nodes (22): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+14 more)

### Community 59 - ".relay"
Cohesion: 0.09
Nodes (8): LessonPeer, Launch, Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.08
Nodes (23): .hasChanges, Correction, check, distinct, fix, .index, .message, problem (+15 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (6): LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "sessions/connection.ts"
Cohesion: 0.15
Nodes (36): stamp(), owner(), matches(), reader(), autosave(), Binding, catalog(), choices() (+28 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.09
Nodes (5): LessonPanelController, .editors, .remaining, LessonPanelActions, LessonPanelLayout

### Community 69 - "save-request.ts"
Cohesion: 0.12
Nodes (21): address(), destination, flat, grouped, note, properties, replacement, saveProposal() (+13 more)

### Community 70 - "agents/connection.ts"
Cohesion: 0.11
Nodes (35): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+27 more)

### Community 72 - "isolatedHome"
Cohesion: 0.17
Nodes (13): manual(), serve(), isolatedHome(), defaultHome(), verify(), dashboardRequest(), operations, Approval (+5 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (59): execute(), cancel(), dispatch(), input, output, testDescriptor(), inventoryGit(), checkHead() (+51 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - ".exchange"
Cohesion: 0.21
Nodes (4): .choice, Selection, .draftDestination, UnassignedExchange

### Community 77 - "hook.ts"
Cohesion: 0.13
Nodes (14): claude, draftReminder(), reminderOption(), codex, args, autoSettings(), configuration(), file (+6 more)

### Community 78 - "draft.ts"
Cohesion: 0.12
Nodes (34): decision(), Display, Host, Offer, reviewUnassigned(), Selection, DraftScope, formats (+26 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.16
Nodes (13): Action, enable, requalify, reset, revoke, Change, DesktopEnrollment, Entry (+5 more)

### Community 80 - "read"
Cohesion: 0.21
Nodes (23): reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar(), desktopSavePair(), inspectDesktop() (+15 more)

### Community 82 - "scope.ts"
Cohesion: 0.20
Nodes (23): fresh(), inboxFull(), storedCard(), dismissGroup(), dismissProposal(), completeGroup(), consumeCopies(), Copy (+15 more)

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.18
Nodes (21): launcher(), terminal(), terminalBaseline(), hook(), interactive(), isProposal(), clear(), ownerGone() (+13 more)

### Community 86 - "dashboard.ts"
Cohesion: 0.21
Nodes (17): slug(), clientActivity(), display(), projectRecords(), eligible, searchTerms(), visible(), activity() (+9 more)

### Community 87 - "lessons/recall.ts"
Cohesion: 0.48
Nodes (6): Notice, localHints(), recall(), retained(), Selection, ancestor()

### Community 88 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 89 - "UnassignedPage"
Cohesion: 0.29
Nodes (3): Item, UnassignedPage, .caution

### Community 93 - "matches.ts"
Cohesion: 0.29
Nodes (8): compare(), Signal, origin(), Earlier, Rule, ruleIdentity(), Target, lessonText()

### Community 94 - "check-codex.mjs"
Cohesion: 0.33
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 95 - "learningEpoch"
Cohesion: 0.39
Nodes (7): fingerprint(), lessonChanges(), time(), learningEpoch(), setLearning(), hasLearning(), initializeLearning()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 99 - "LessonPanelButton"
Cohesion: 0.22
Nodes (4): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds

### Community 100 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 101 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 103 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 104 - "readRoster"
Cohesion: 0.38
Nodes (7): verify(), connectInventoryRecall(), inspect(), readRoster(), verify(), rosterBody(), directory()

### Community 106 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 108 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 111 - "lessonCommand"
Cohesion: 0.80
Nodes (6): lessonCommand(), accept(), cancel(), display(), finish(), write()

## Knowledge Gaps
- **115 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+110 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 524 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalSettings`, `ProposalEnrollment`, `.exchange`, `UnassignedView`, `DesktopSettings`, `.request`, `DesktopEnrollment`, `LessonReceipt`, `Foundation`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _115 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `LessonWorkspace`, `.exchange`, `Foundation`, `LessonMeasurement`, `AppKit`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.13105413105413105 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelController` connect `LessonPanelController` to `NSObject`, `LessonWorkspace`, `LessonMeasurement`, `AppKit`, `LessonPanelText`, `LessonPanelInput`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `digest` be split into smaller, more focused modules?**
  _Cohesion score 0.11690821256038647 - nodes in this community are weakly interconnected._