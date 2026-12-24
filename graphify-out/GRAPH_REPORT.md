# Graph Report - project-memory  (2026-12-24)

## Corpus Check
- 329 files · ~111,983 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2275 nodes · 6916 edges · 124 communities (94 shown, 30 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 346 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `16883223`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- learningEpoch
- ProposalSettingsView
- LessonChannel
- access.ts
- Folder
- refresh.cjs
- projects/learning.ts
- Store
- ref_node_child_process
- inbox/save.ts
- validate_pr_body.cjs
- build-review.sh
- scope.ts
- proposal-registry.ts
- UnassignedView
- add-client.js
- codex/terminal.ts
- baseline/review.ts
- Dashboard
- validate.ts
- pages.js
- navigation.js
- desktop-enrollment.ts
- transitions.js
- AppKit
- LocalWebView
- Dashboard
- sharing/review.ts
- desktop-queue.ts
- compile-styles.mjs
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
- .directory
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
- observe.ts
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelSurface
- access
- LessonPanelController
- save-request.ts
- reply.ts
- .installation
- proposal-roster.ts
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- identity.ts
- draft.ts
- DesktopEnrollment
- read
- .permits
- inbox/review.ts
- publish-refresh.cjs
- Surface
- cli.ts
- dashboard.ts
- desktop-review.ts
- components.js
- UnassignedPage
- CodexDesktopInstallation
- DesktopSettingsView
- .place
- ProposalSettings
- check-codex.mjs
- LessonPanelLayout
- validate_wiki_pr_body.cjs
- integer
- ProposalEnrollment
- LessonPanelButton
- detail-html.cjs
- State
- Selection
- Panel
- LessonLocation
- validTurn
- Capacity
- segments.js
- DesktopEnrollment.Action
- Reader
- lessonCommand
- flag
- resume-request.ts
- Correction
- .validItem
- save-proposal.ts
- operator.ts
- desktopPilot
- Problem
- LessonPanelActions
- LessonPanelPath
- Action

## God Nodes (most connected - your core abstractions)
1. `identity()` - 79 edges
2. `digest()` - 76 edges
3. `Store` - 74 edges
4. `learningEpoch()` - 51 edges
5. `LessonPanelInput` - 48 edges
6. `access()` - 47 edges
7. `policy()` - 44 edges
8. `fields()` - 40 edges
9. `read()` - 37 edges
10. `Identity` - 35 edges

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

## Communities (124 total, 30 thin omitted)

### Community 0 - "learningEpoch"
Cohesion: 0.18
Nodes (19): lessonChanges(), time(), checkoutName(), lessonCheckouts(), recordProof(), retainedReports, retainedWhere, lessonSummaries() (+11 more)

### Community 1 - "ProposalSettingsView"
Cohesion: 0.22
Nodes (4): ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.16
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.21
Nodes (27): checkpoint(), details(), correct(), claim(), current(), resume(), save(), saveFor() (+19 more)

### Community 4 - "Folder"
Cohesion: 0.17
Nodes (7): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "projects/learning.ts"
Cohesion: 0.38
Nodes (9): setLearning(), catalog(), supportedLayouts(), initializeDiscovery(), hasLearning(), initializeLearning(), ensureSkipCounts(), initialize() (+1 more)

### Community 7 - "Store"
Cohesion: 0.33
Nodes (10): reader(), eligible(), Proposal, withSource(), Source, Learning, authorize(), Store (+2 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.17
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "inbox/save.ts"
Cohesion: 0.19
Nodes (23): DraftScope, canonicalCard(), inboxCard(), pendingRows, savedId(), uuid, confirmPrivateLesson(), reviewedWording() (+15 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "scope.ts"
Cohesion: 0.18
Nodes (25): lessonInspection(), inspect(), projectPage(), panelChoice(), lessonSelection(), failures, reviewOnMac(), LessonDraft (+17 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.08
Nodes (71): proposalSession(), assertion(), execute(), connectWriter(), bind(), select(), contention(), measurementBinding() (+63 more)

### Community 14 - "UnassignedView"
Cohesion: 0.08
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "codex/terminal.ts"
Cohesion: 0.14
Nodes (18): names, refusal(), registration(), Peer, Submission, desktopSignal(), signal, learningInstructions (+10 more)

### Community 17 - "baseline/review.ts"
Cohesion: 0.33
Nodes (13): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+5 more)

### Community 19 - "validate.ts"
Cohesion: 0.05
Nodes (71): engine, names, parts, require, source, Link, lessonCall(), run() (+63 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "desktop-enrollment.ts"
Cohesion: 0.28
Nodes (18): manageDesktop(), apply(), preview(), request(), binding(), DesktopSource, DesktopTarget, enroll() (+10 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.12
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.11
Nodes (5): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 27 - "sharing/review.ts"
Cohesion: 0.40
Nodes (8): Card, Project, approveShare(), decision(), invalidate(), revokeShare(), hasShares(), initializeShares()

### Community 28 - "desktop-queue.ts"
Cohesion: 0.23
Nodes (19): verify(), checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity() (+11 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.19
Nodes (13): environment(), sample(), check(), supported(), check(), checkGrok(), healthy(), output() (+5 more)

### Community 35 - "activity.js"
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "ask/review.ts"
Cohesion: 0.33
Nodes (10): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved() (+2 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "ref_node_path"
Cohesion: 0.12
Nodes (27): verify(), visit(), skill, fingerprint(), isolatedHome(), defaultHome(), owned(), storage() (+19 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - ".directory"
Cohesion: 0.15
Nodes (4): Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "pilot.ts"
Cohesion: 0.22
Nodes (15): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+7 more)

### Community 46 - "desktop-resume.ts"
Cohesion: 0.16
Nodes (13): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), resumeDemo() (+5 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.18
Nodes (4): DesktopSettings, .active, .visible, .entry

### Community 49 - "demo.mjs"
Cohesion: 0.09
Nodes (19): handle, load(), loads, _meta, missing, request(), resolve(), draft (+11 more)

### Community 50 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 52 - "Foundation"
Cohesion: 0.21
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.12
Nodes (20): approvalDirectory(), authorizedLessonHost(), accept(), live(), present(), { raw, cancelled, deadline, host }, Action, actions (+12 more)

### Community 54 - "Bridge"
Cohesion: 0.15
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 55 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.09
Nodes (6): LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "observe.ts"
Cohesion: 0.18
Nodes (16): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+8 more)

### Community 59 - ".relay"
Cohesion: 0.10
Nodes (7): LessonPeer, Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.11
Nodes (13): LessonPanelInput, .category, .guidance, .hintRecipients, .original, .pending, .policy, .revision (+5 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "access"
Cohesion: 0.12
Nodes (45): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+37 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.12
Nodes (5): LessonPanelController, .editors, .hasChanges, .remaining, .values

### Community 69 - "save-request.ts"
Cohesion: 0.19
Nodes (14): address(), saveProposal(), Address, Attempt, Frame, reply(), saveRequest(), abort() (+6 more)

### Community 70 - "reply.ts"
Cohesion: 0.39
Nodes (8): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present()

### Community 72 - "proposal-roster.ts"
Cohesion: 0.16
Nodes (16): verify(), connectInventoryRecall(), inspect(), name, physicalFiles(), readRoster(), verify(), rosterBody() (+8 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (55): draftSchema, testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read() (+47 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "identity.ts"
Cohesion: 0.11
Nodes (27): claude, draftReminder(), reminderOption(), codex, args, autoSettings(), configuration(), file (+19 more)

### Community 78 - "draft.ts"
Cohesion: 0.12
Nodes (24): PanelItem, decision(), Display, Host, Offer, reviewUnassigned(), fresh(), Selection (+16 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.22
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "read"
Cohesion: 0.24
Nodes (18): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+10 more)

### Community 82 - "inbox/review.ts"
Cohesion: 0.34
Nodes (11): storedCard(), dismissGroup(), dismissProposal(), completeGroup(), consumeCopies(), Copy, membership(), Membership (+3 more)

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.14
Nodes (24): terminalBaseline(), manual(), isProposal(), clear(), ownerGone(), trial(), workflows, [action, key, arg, native, mode, extra] (+16 more)

### Community 86 - "dashboard.ts"
Cohesion: 0.14
Nodes (27): refresh(), reasons, fields(), slug(), localDay(), clientActivity(), display(), projectRecords() (+19 more)

### Community 87 - "desktop-review.ts"
Cohesion: 0.25
Nodes (17): Host, Decision, saveUnassigned(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate() (+9 more)

### Community 88 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 89 - "UnassignedPage"
Cohesion: 0.26
Nodes (3): Item, UnassignedPage, .caution

### Community 93 - "ProposalSettings"
Cohesion: 0.18
Nodes (4): ProposalSettings, .live, .report, .agents

### Community 94 - "check-codex.mjs"
Cohesion: 0.33
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "integer"
Cohesion: 0.30
Nodes (3): Activity, integer(), row

### Community 99 - "LessonPanelButton"
Cohesion: 0.15
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 100 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 101 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 104 - "LessonLocation"
Cohesion: 0.35
Nodes (3): Installed, LessonLocation, FileIdentity

### Community 105 - "validTurn"
Cohesion: 0.42
Nodes (11): dynamicTools(), validTurn(), terminal(), approved(), open(), begin(), check(), end() (+3 more)

### Community 106 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 108 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 111 - "lessonCommand"
Cohesion: 0.80
Nodes (6): lessonCommand(), accept(), cancel(), display(), finish(), write()

### Community 113 - "resume-request.ts"
Cohesion: 0.24
Nodes (8): examples, Pick, Frame, inputSchema, resumeRequest(), fresh(), request(), Selection

### Community 114 - "Correction"
Cohesion: 0.22
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 116 - "save-proposal.ts"
Cohesion: 0.22
Nodes (8): destination, flat, grouped, note, properties, replacement, saveTools, text

### Community 117 - "operator.ts"
Cohesion: 0.39
Nodes (6): title(), reviewReference(), Note, reviewTask(), proposal(), Update

### Community 119 - "desktopPilot"
Cohesion: 0.39
Nodes (6): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation()

### Community 120 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 123 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

## Knowledge Gaps
- **117 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+112 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 532 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalEnrollment`, `UnassignedExchange`, `UnassignedView`, `DesktopSettings`, `.request`, `DesktopEnrollment`, `LessonReceipt`, `Foundation`, `ProposalSettings`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _117 weakly-connected nodes found - possible missing edges._
- **Should `proposal-registry.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07912087912087912 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettingsView`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `UnassignedExchange`, `Correction`, `.init`, `.display`, `LessonMeasurement`, `LessonPanelActions`, `.place`, `ProposalSettings`, `LessonPanelLayout`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `UnassignedView` be split into smaller, more focused modules?**
  _Cohesion score 0.08130081300813008 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `integer`, `ProposalEnrollment`, `Folder`, `Selection`, `DesktopEnrollment`, `.request`, `flag`, `LessonReceipt`, `.init`, `Surface`, `.validItem`, `UnassignedPage`, `CodexDesktopInstallation`, `LessonPanelInput`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `codex/terminal.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14333333333333334 - nodes in this community are weakly interconnected._