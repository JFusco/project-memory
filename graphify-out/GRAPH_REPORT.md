# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 333 files · ~114,277 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2301 nodes · 7070 edges · 122 communities (94 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 347 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e9b6b81e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- projects/learning.ts
- ProposalSettings
- LessonChannel
- access.ts
- Folder
- refresh.cjs
- inbox/review.ts
- mcp/serve.ts
- ref_node_child_process
- inbox/provenance.ts
- validate_pr_body.cjs
- build-review.sh
- draft.ts
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- dashboard.ts
- Dashboard
- lessons/recall.ts
- pages.js
- navigation.js
- validate.ts
- transitions.js
- AppKit
- viewer/activity.ts
- Dashboard
- grants.ts
- desktop-review.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- identity.ts
- client-details.js
- compile-styles.mjs
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- .permitted
- filters.js
- .place
- DesktopSettings
- LessonMeasurement
- demo.mjs
- saveRequest
- .init
- Foundation
- mac-review.ts
- Bridge
- attempt.ts
- lessons.js
- LessonPanelText
- rule.ts
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelSurface
- agents/connection.ts
- LessonPanelController
- record
- learningEpoch
- lessons/source.ts
- ref_node_path
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- LessonReceipt
- inbox/save.ts
- DesktopEnrollment
- desktop-recovery.ts
- .permits
- LocalWebView
- publish-refresh.cjs
- Surface
- cli.ts
- digest
- components.js
- DesktopSettingsView
- Correction
- .installation
- NSObject
- summaries.ts
- call.ts
- discover
- LessonPanelLayout
- validate_wiki_pr_body.cjs
- save-request.ts
- reply.ts
- LessonPanelButton
- desktopPilot
- tools.ts
- Selection
- ProposalEnrollment
- open
- respond
- segments.js
- pilot.ts
- UnassignedPage
- detail-html.cjs
- State
- Panel
- validTurn
- Action
- Capacity
- DesktopEnrollment.Action
- LessonPanelActions
- LessonPanelPath

## God Nodes (most connected - your core abstractions)
1. `identity()` - 84 edges
2. `Store` - 77 edges
3. `digest()` - 76 edges
4. `access()` - 56 edges
5. `learningEpoch()` - 51 edges
6. `LessonPanelInput` - 48 edges
7. `policy()` - 44 edges
8. `fields()` - 40 edges
9. `Identity` - 38 edges
10. `read()` - 37 edges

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

## Communities (122 total, 28 thin omitted)

### Community 0 - "projects/learning.ts"
Cohesion: 0.30
Nodes (11): lessonChanges(), time(), lessonCheckouts(), retainedReports, retainedWhere, setLearning(), cutoff(), expire() (+3 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.11
Nodes (8): ProposalSettings, .live, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.19
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.20
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+19 more)

### Community 4 - "Folder"
Cohesion: 0.11
Nodes (13): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+5 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "inbox/review.ts"
Cohesion: 0.20
Nodes (17): inboxFull(), storedCard(), dismissGroup(), dismissProposal(), Measurement, completeGroup(), consumeCopies(), Copy (+9 more)

### Community 7 - "mcp/serve.ts"
Cohesion: 0.36
Nodes (7): dynamicTools(), names, refusal(), learningInstructions, learningTools, lessonMessage(), chatTools

### Community 8 - "ref_node_child_process"
Cohesion: 0.17
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "inbox/provenance.ts"
Cohesion: 0.40
Nodes (9): checksum(), Contributor, decode(), encode(), isInventoryClaim(), recordProvenance(), savedProvenance(), hasProvenance() (+1 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "draft.ts"
Cohesion: 0.13
Nodes (24): desktopDecision(), desktopPathDisplay(), escapeScalar(), panelChoice(), decision(), Display, Host, Offer (+16 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.13
Nodes (42): proposalSession(), assertion(), execute(), connectWriter(), contention(), proposalSender(), confirmedWriters(), current() (+34 more)

### Community 14 - "UnassignedView"
Cohesion: 0.11
Nodes (10): DraftRows, .isFlipped, Focus, back, next, previous, refresh, UnassignedView (+2 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "dashboard.ts"
Cohesion: 0.12
Nodes (37): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+29 more)

### Community 19 - "lessons/recall.ts"
Cohesion: 0.42
Nodes (9): localHints(), recall(), retained(), Selection, readShare(), guidance(), signal(), snapshot() (+1 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "validate.ts"
Cohesion: 0.09
Nodes (25): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+17 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.12
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "viewer/activity.ts"
Cohesion: 0.12
Nodes (22): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+14 more)

### Community 27 - "grants.ts"
Cohesion: 0.14
Nodes (24): registration(), Peer, Submission, terminal(), approved(), clearGrants(), key(), permission() (+16 more)

### Community 28 - "desktop-review.ts"
Cohesion: 0.15
Nodes (39): Host, Decision, saveUnassigned(), connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft (+31 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.15
Nodes (32): owned(), checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity() (+24 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.17
Nodes (16): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), check() (+8 more)

### Community 35 - "activity.js"
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "identity.ts"
Cohesion: 0.10
Nodes (39): choice(), macPanel(), reviewPanel(), windowPath, ask(), draftPanels(), Panel, Show (+31 more)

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

### Community 47 - "DesktopSettings"
Cohesion: 0.18
Nodes (4): DesktopSettings, .active, .visible, .entry

### Community 48 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 49 - "demo.mjs"
Cohesion: 0.09
Nodes (19): handle, load(), loads, _meta, missing, request(), resolve(), draft (+11 more)

### Community 50 - "saveRequest"
Cohesion: 0.33
Nodes (8): address(), reply(), saveRequest(), abort(), close(), consume(), prepare(), request()

### Community 52 - "Foundation"
Cohesion: 0.21
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "mac-review.ts"
Cohesion: 0.14
Nodes (20): lessonCommand(), accept(), cancel(), display(), finish(), write(), PanelItem, authorizedLessonHost() (+12 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 55 - "attempt.ts"
Cohesion: 0.21
Nodes (10): attempt(), close(), finish(), method(), Notice, Probe, Sample, Selection (+2 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.09
Nodes (6): LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "rule.ts"
Cohesion: 0.24
Nodes (10): compare(), bucket(), counters(), Grade, Sequence, series, tally(), totals() (+2 more)

### Community 59 - ".relay"
Cohesion: 0.17
Nodes (6): Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.09
Nodes (15): .hasChanges, LessonPanelInput, .category, .guidance, .hintRecipients, .original, .pending, .policy (+7 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.17
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "agents/connection.ts"
Cohesion: 0.11
Nodes (50): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+42 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.14
Nodes (4): LessonPanelController, .editors, .remaining, .values

### Community 69 - "record"
Cohesion: 0.36
Nodes (10): correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout(), record() (+2 more)

### Community 70 - "learningEpoch"
Cohesion: 0.21
Nodes (24): previewInbox(), attested(), currentCheckout(), decisionTime(), ProposalHost, selected(), submitProposal(), expected() (+16 more)

### Community 71 - "lessons/source.ts"
Cohesion: 0.27
Nodes (11): origin(), Earlier, matches(), reader(), recordProof(), Rule, eligible(), withSource() (+3 more)

### Community 72 - "ref_node_path"
Cohesion: 0.08
Nodes (27): verify(), visit(), skill, approvalDirectory(), autoSettings(), Action, actions, exchange() (+19 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (60): ReviewConnection, serveResume(), disconnect(), release(), send(), draftSchema, testDescriptor(), inventoryGit() (+52 more)

### Community 74 - "LessonWorkspace"
Cohesion: 0.11
Nodes (3): LessonWorkspace, UnassignedReview, .editing

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 78 - "inbox/save.ts"
Cohesion: 0.16
Nodes (26): DraftScope, LessonDraft, canonicalCard(), inboxCard(), pendingRows, savedId(), uuid, confirmPrivateLesson() (+18 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.22
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "desktop-recovery.ts"
Cohesion: 0.27
Nodes (15): desktopOffer(), matchingPins(), reviewDestination(), DesktopPanel, desktopRequest(), desktopSavePair(), inspectDesktop(), inspectDesktopPage() (+7 more)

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
Cohesion: 0.09
Nodes (36): claude, isReview(), reminderOption(), codex, args, configuration(), file, settings() (+28 more)

### Community 86 - "digest"
Cohesion: 0.17
Nodes (24): lessonInspection(), inspect(), projectPage(), Installation, measurementBinding(), currentContributors(), Candidate, candidates() (+16 more)

### Community 87 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 89 - "Correction"
Cohesion: 0.14
Nodes (9): Correction, check, distinct, fix, .index, .message, problem, substantive (+1 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "summaries.ts"
Cohesion: 0.23
Nodes (13): Card, Project, Proposal, approveShare(), decision(), invalidate(), revokeShare(), lessonSummaries() (+5 more)

### Community 93 - "call.ts"
Cohesion: 0.50
Nodes (9): lessonCall(), run(), attemptKey(), recordCandidate(), source(), observation(), receipt(), retained() (+1 more)

### Community 94 - "discover"
Cohesion: 0.47
Nodes (4): discover(), receive(), send(), matches()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "save-request.ts"
Cohesion: 0.15
Nodes (13): destination, flat, grouped, note, properties, replacement, saveProposal(), saveTools (+5 more)

### Community 98 - "reply.ts"
Cohesion: 0.39
Nodes (8): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present()

### Community 99 - "LessonPanelButton"
Cohesion: 0.16
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 100 - "desktopPilot"
Cohesion: 0.80
Nodes (5): desktopPilot(), advance(), finish(), hostTurn(), request()

### Community 101 - "tools.ts"
Cohesion: 0.20
Nodes (9): empty, progressTools, receipt, text, discoveryTools, manualTools, string, tools (+1 more)

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 105 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 106 - "respond"
Cohesion: 0.25
Nodes (9): Frame, inputSchema, resumeRequest(), fresh(), request(), Selection, desktopSignal(), signal (+1 more)

### Community 108 - "pilot.ts"
Cohesion: 0.17
Nodes (10): automated(), draftReminder(), delegated(), Launch, Peer, Verify, consultation(), Link (+2 more)

### Community 109 - "UnassignedPage"
Cohesion: 0.29
Nodes (3): Item, UnassignedPage, .caution

### Community 112 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 113 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 115 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 116 - "validTurn"
Cohesion: 0.57
Nodes (7): draftWorkspace(), validTurn(), progress(), close(), fresh(), live(), request()

### Community 117 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

### Community 118 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 119 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

## Knowledge Gaps
- **117 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+112 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 533 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalSettings`, `ProposalEnrollment`, `LessonWorkspace`, `UnassignedExchange`, `LessonReceipt`, `DesktopSettings`, `.request`, `DesktopEnrollment`, `Foundation`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _117 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.11260504201680673 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `LessonPanelActions`, `LessonPanelSurface`, `ProposalSettings`, `LessonPanelController`, `Selection`, `LessonWorkspace`, `UnassignedExchange`, `.place`, `LessonMeasurement`, `Correction`, `LessonPanelLayout`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `Folder`, `Selection`, `ProposalEnrollment`, `LessonReceipt`, `UnassignedPage`, `DesktopEnrollment`, `.request`, `.init`, `Surface`, `Bridge`, `.installation`, `LessonPanelInput`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `draft.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12962962962962962 - nodes in this community are weakly interconnected._