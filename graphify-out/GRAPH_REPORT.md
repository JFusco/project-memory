# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 338 files · ~117,204 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2357 nodes · 7254 edges · 112 communities (85 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 371 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `75f1d1b8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- summaries.ts
- ProposalSettings
- LessonChannel
- bind.ts
- Folder
- publish-refresh.cjs
- access.ts
- access
- identity.ts
- digest
- validate_pr_body.cjs
- build-review.sh
- unassigned-review.ts
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- policy
- Dashboard
- validate.ts
- pages.js
- navigation.js
- contract.ts
- transitions.js
- AppKit
- observe.ts
- Dashboard
- agents/connection.ts
- desktop-enrollment.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- localReview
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
- pilot.ts
- .init
- Foundation
- proposal-command.ts
- Bridge
- attempt.ts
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
- learningEpoch
- verify.ts
- ref_node_fs
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- LessonReceipt
- draft.ts
- DesktopEnrollment
- desktop-recovery.ts
- .permits
- LocalWebView
- monitor.ts
- Surface
- cli.ts
- read
- render
- Correction
- .installation
- NSObject
- eligible.ts
- viewer/serve.ts
- changed.mjs
- LessonPanelLayout
- validate_wiki_pr_body.cjs
- LessonPanelButton
- mcp/serve.ts
- Selection
- open
- segments.js
- UnassignedPage
- State
- Panel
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
5. `learningEpoch()` - 54 edges
6. `LessonPanelInput` - 49 edges
7. `policy()` - 44 edges
8. `fields()` - 40 edges
9. `read()` - 40 edges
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

## Communities (112 total, 27 thin omitted)

### Community 0 - "summaries.ts"
Cohesion: 0.19
Nodes (18): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries(), prose() (+10 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.10
Nodes (8): ProposalEnrollment, ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.16
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "bind.ts"
Cohesion: 0.21
Nodes (26): checkpoint(), details(), correct(), claim(), current(), resume(), save(), saveFor() (+18 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (16): GrokPrompt, LessonPeer, Mode, confirmation, desktop, proposals, recall, ProposalExchange (+8 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (35): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+27 more)

### Community 6 - "access.ts"
Cohesion: 0.19
Nodes (19): LessonDraft, inboxFull(), pendingRows, storedCard(), dismissGroup(), dismissProposal(), completeGroup(), consumeCopies() (+11 more)

### Community 7 - "access"
Cohesion: 0.18
Nodes (24): owner(), stageDraft(), available(), close(), current(), select(), canCreate(), finish() (+16 more)

### Community 8 - "identity.ts"
Cohesion: 0.08
Nodes (31): automated(), claude, correlate(), Correlation, delegated(), missingEvidence, report(), sameChat() (+23 more)

### Community 9 - "digest"
Cohesion: 0.21
Nodes (19): lessonInspection(), inspect(), projectPage(), Installation, measurementBinding(), checksum(), Contributor, currentContributors() (+11 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "unassigned-review.ts"
Cohesion: 0.12
Nodes (26): panelChoice(), PanelItem, lessonSelection(), failures, reviewOnMac(), decision(), Display, Host (+18 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.18
Nodes (26): setLearning(), approve(), changeEnrollment(), manageWriters(), publish(), interruptedRemoval(), membershipView(), missingDestination() (+18 more)

### Community 14 - "UnassignedView"
Cohesion: 0.13
Nodes (7): UnassignedReview, .editing, DraftRows, .isFlipped, UnassignedView, .acceptsFirstResponder, .controls

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "policy"
Cohesion: 0.21
Nodes (23): approve(), ownerGone(), evidence(), note(), section(), sections, readBaseline(), viewBaseline() (+15 more)

### Community 19 - "validate.ts"
Cohesion: 0.22
Nodes (20): lessonCall(), run(), recordCandidate(), localHints(), recall(), retained(), Selection, Proposal (+12 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "contract.ts"
Cohesion: 0.12
Nodes (16): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+8 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.16
Nodes (3): AppKit, Launch, WebKit

### Community 25 - "observe.ts"
Cohesion: 0.14
Nodes (19): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+11 more)

### Community 27 - "agents/connection.ts"
Cohesion: 0.10
Nodes (43): registration(), Peer, Submission, terminal(), approved(), Approval, connect(), check() (+35 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.19
Nodes (32): connectDesktop(), pin(), capacity(), desktopPage(), projection(), snapshot(), desktopCard(), fingerprint() (+24 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.24
Nodes (18): checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), localPair(), Options (+10 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.13
Nodes (19): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), check() (+11 more)

### Community 35 - "activity.js"
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "localReview"
Cohesion: 0.10
Nodes (35): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+27 more)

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
Cohesion: 0.18
Nodes (21): clean(), hasCredentialAssignment(), slug(), permissionSummary(), clientActivity(), display(), projectRecords(), eligible (+13 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.15
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 49 - "desktop-resume.ts"
Cohesion: 0.06
Nodes (31): handle, load(), loads, _meta, missing, request(), resolve(), draft (+23 more)

### Community 50 - "pilot.ts"
Cohesion: 0.10
Nodes (41): draftWorkspace(), dynamicTools(), names, refusal(), desktopPilot(), advance(), finish(), hostTurn() (+33 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.13
Nodes (22): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost() (+14 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 55 - "attempt.ts"
Cohesion: 0.12
Nodes (20): Link, Guidance, attempt(), close(), finish(), method(), Notice, Probe (+12 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.09
Nodes (6): LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "desktop-review.ts"
Cohesion: 0.21
Nodes (17): desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar(), desktopReview(), Host, Decision (+9 more)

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
Cohesion: 0.08
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "local-review.ts"
Cohesion: 0.20
Nodes (19): stamp(), resumeFor(), autosave(), Binding, catalog(), choices(), choose(), assign() (+11 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.12
Nodes (4): LessonPanelController, .editors, .hasChanges, .remaining

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 70 - "learningEpoch"
Cohesion: 0.19
Nodes (25): attested(), ProposalHost, submitProposal(), expected(), confirmedWriters(), current(), verify(), Scope (+17 more)

### Community 71 - "verify.ts"
Cohesion: 0.26
Nodes (12): attemptKey(), compare(), Observation, Signal, origin(), Earlier, matches(), Rule (+4 more)

### Community 72 - "ref_node_fs"
Cohesion: 0.16
Nodes (21): verify(), visit(), skill, owned(), storage(), checkSidecars(), stat(), storeFile() (+13 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (56): draftSchema, testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read() (+48 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "LessonReceipt"
Cohesion: 0.18
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 78 - "draft.ts"
Cohesion: 0.16
Nodes (27): DraftScope, formats, lessonDraft(), plain(), prose, reviewDraft(), scoped(), canonicalCard() (+19 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.22
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "desktop-recovery.ts"
Cohesion: 0.34
Nodes (11): desktopOffer(), matchingPins(), reviewDestination(), desktopSavePair(), inspectDesktop(), inspectDesktopPage(), needsRecovery(), fingerprint() (+3 more)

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
Cohesion: 0.10
Nodes (28): isReview(), args, autoSettings(), configuration(), file, settings(), launcher(), terminal() (+20 more)

### Community 86 - "read"
Cohesion: 0.18
Nodes (26): confirmGrok(), proposalSession(), assertion(), execute(), confirmSubmission(), snapshot(), SubmissionPreview, connectConfirmedWriter() (+18 more)

### Community 89 - "Correction"
Cohesion: 0.22
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "eligible.ts"
Cohesion: 0.24
Nodes (14): reader(), recordProof(), Card, eligible(), Project, withSource(), approveShare(), decision() (+6 more)

### Community 94 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 99 - "LessonPanelButton"
Cohesion: 0.18
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "mcp/serve.ts"
Cohesion: 0.13
Nodes (17): empty, progressTools, receipt, text, desktopSignal(), signal, observationSchema, signalSchema (+9 more)

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 105 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 109 - "UnassignedPage"
Cohesion: 0.14
Nodes (8): Item, UnassignedPage, .caution, Focus, back, next, previous, refresh

### Community 113 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 115 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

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
- **119 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+114 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 546 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `Correction`, `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `LessonWorkspace`, `UnassignedExchange`, `.place`, `LessonMeasurement`, `LessonPanelActions`, `.fields`, `LessonPanelLayout`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _119 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10336817653890824 - nodes in this community are weakly interconnected._
- **Why does `Folder` connect `Folder` to `ProposalSettings`, `Selection`, `.init`, `Bridge`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.054414414414414414 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `ProposalSettings`, `Folder`, `Selection`, `LessonReceipt`, `UnassignedPage`, `DesktopEnrollment`, `.request`, `.init`, `Surface`, `Bridge`, `.installation`, `LessonPanelInput`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.0660377358490566 - nodes in this community are weakly interconnected._