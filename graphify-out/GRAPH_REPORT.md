# Graph Report - project-memory  (2026-12-24)

## Corpus Check
- 329 files · ~111,989 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2274 nodes · 6914 edges · 108 communities (84 shown, 24 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 346 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9ef29c29`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- projects/learning.ts
- ProposalSettings
- LessonChannel
- access.ts
- Folder
- refresh.cjs
- .permitted
- agents/connection.ts
- ref_node_child_process
- inbox/provenance.ts
- validate_pr_body.cjs
- build-review.sh
- learningEpoch
- proposal-registry.ts
- UnassignedView
- add-client.js
- mcp/serve.ts
- policy
- Dashboard
- validate.ts
- pages.js
- navigation.js
- compile.ts
- transitions.js
- AppKit
- contract.ts
- Dashboard
- grants.ts
- desktop-queue.ts
- ref_node_path
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- ask/review.ts
- client-details.js
- ref_node_fs
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- validTurn
- filters.js
- resume-demo.ts
- DesktopSettings
- verify.ts
- check-discovery.mjs
- LessonReceipt
- .init
- Foundation
- measurement.ts
- Bridge
- attempt.ts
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
- sessions/connection.ts
- LessonPanelController
- save-request.ts
- .plain
- lessons/recall.ts
- inbox/recall.ts
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- identity.ts
- draft.ts
- DesktopEnrollment
- read
- .permits
- .button
- publish-refresh.cjs
- Surface
- cli.ts
- dashboard.ts
- demo.mjs
- components.js
- UnassignedPage
- .installation
- check-codex.mjs
- LessonPanelLayout
- validate_wiki_pr_body.cjs
- Activity
- ProposalEnrollment
- LessonPanelButton
- Selection
- Panel
- open
- segments.js
- Reader
- integer
- Correction
- pilot.ts
- LessonPanelActions
- LessonPanelPath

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
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `.values` --references--> `LessonPanelText`  [INFERRED]
  scripts/mac/dashboard/Native/LessonPanel.swift → scripts/mac/dashboard/Native/LessonPanelText.swift
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (108 total, 24 thin omitted)

### Community 0 - "projects/learning.ts"
Cohesion: 0.20
Nodes (17): fingerprint(), fresh(), lessonChanges(), time(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries() (+9 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.10
Nodes (8): ProposalSettings, .live, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.13
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.23
Nodes (26): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+18 more)

### Community 4 - "Folder"
Cohesion: 0.11
Nodes (13): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+5 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.16
Nodes (17): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+9 more)

### Community 7 - "agents/connection.ts"
Cohesion: 0.15
Nodes (23): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), approved() (+15 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.23
Nodes (5): foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "inbox/provenance.ts"
Cohesion: 0.11
Nodes (38): Decision, DraftScope, lessonDraft(), canonicalCard(), inboxCard(), pendingRows, savedId(), storedCard() (+30 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "learningEpoch"
Cohesion: 0.25
Nodes (22): inboxFull(), dismissProposal(), completeGroup(), membership(), pendingGroups(), scopedWriters, previewInbox(), pendingPage() (+14 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.13
Nodes (35): approvalDirectory(), Action, actions, exchange(), proposalCommand(), proposalExchange(), proposalSession(), assertion() (+27 more)

### Community 14 - "UnassignedView"
Cohesion: 0.08
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "mcp/serve.ts"
Cohesion: 0.23
Nodes (11): desktopSignal(), signal, learningInstructions, learningTools, lessonMessage(), respond(), chatTools, discoveryTools (+3 more)

### Community 17 - "policy"
Cohesion: 0.19
Nodes (26): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+18 more)

### Community 18 - "Dashboard"
Cohesion: 0.06
Nodes (7): Dashboard, .contents, LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 19 - "validate.ts"
Cohesion: 0.31
Nodes (13): lessonCall(), run(), recordCandidate(), source(), empty, guidance(), observation(), receipt() (+5 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "compile.ts"
Cohesion: 0.17
Nodes (10): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+2 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.11
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "contract.ts"
Cohesion: 0.16
Nodes (12): Field, guidanceSchema, narrative, observationSchema, receiptSchema, Shape, Signal, signalSchema (+4 more)

### Community 27 - "grants.ts"
Cohesion: 0.11
Nodes (31): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+23 more)

### Community 28 - "desktop-queue.ts"
Cohesion: 0.09
Nodes (68): connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate(), snapshot() (+60 more)

### Community 29 - "ref_node_path"
Cohesion: 0.31
Nodes (12): checkoutRevision(), ProposalRecipient, recipientKey(), validRecipient(), Consent, current(), initialWriters(), insert() (+4 more)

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

### Community 36 - "ask/review.ts"
Cohesion: 0.15
Nodes (19): choice(), macPanel(), reviewPanel(), windowPath, ask(), Show, replacement(), savedTime() (+11 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "ref_node_fs"
Cohesion: 0.11
Nodes (9): verify(), visit(), all, changes, sha, skill, input, web (+1 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "validTurn"
Cohesion: 0.20
Nodes (20): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+12 more)

### Community 46 - "resume-demo.ts"
Cohesion: 0.19
Nodes (9): demo, examples, Pick, resumeDemo(), ReviewConnection, serveResume(), disconnect(), release() (+1 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.14
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "verify.ts"
Cohesion: 0.31
Nodes (10): attemptKey(), compare(), Observation, recordProof(), Rule, ruleIdentity(), Target, retained() (+2 more)

### Community 49 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 50 - "LessonReceipt"
Cohesion: 0.11
Nodes (10): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting (+2 more)

### Community 52 - "Foundation"
Cohesion: 0.21
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "measurement.ts"
Cohesion: 0.15
Nodes (20): lessonInspection(), inspect(), projectPage(), PanelItem, lessonSelection(), accept(), live(), present() (+12 more)

### Community 54 - "Bridge"
Cohesion: 0.15
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 55 - "attempt.ts"
Cohesion: 0.19
Nodes (12): Notice, Probe, Sample, Selection, used, bucket(), counters(), Grade (+4 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.09
Nodes (6): LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "observe.ts"
Cohesion: 0.14
Nodes (19): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+11 more)

### Community 59 - ".relay"
Cohesion: 0.17
Nodes (6): Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.13
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.10
Nodes (13): LessonPanelInput, .category, .guidance, .hintRecipients, .pending, .policy, .revision, .desktopDraft (+5 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.17
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.10
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "sessions/connection.ts"
Cohesion: 0.12
Nodes (43): stamp(), owner(), resumeFor(), attempt(), close(), finish(), method(), forProject() (+35 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.13
Nodes (5): LessonPanelController, .editors, .hasChanges, .remaining, .values

### Community 69 - "save-request.ts"
Cohesion: 0.11
Nodes (23): Panel, destination, flat, grouped, note, properties, replacement, saveProposal() (+15 more)

### Community 71 - "lessons/recall.ts"
Cohesion: 0.36
Nodes (8): localHints(), recall(), retained(), Selection, Proposal, readShare(), signal(), ancestor()

### Community 72 - "inbox/recall.ts"
Cohesion: 0.14
Nodes (28): connectWriter(), bind(), select(), contention(), currentContributors(), Candidate, candidates(), connectInventoryRecall() (+20 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (60): lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost(), execute() (+52 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.27
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "identity.ts"
Cohesion: 0.13
Nodes (24): claude, draftReminder(), reminderOption(), codex, cursor, desktop, grok, hook() (+16 more)

### Community 78 - "draft.ts"
Cohesion: 0.15
Nodes (19): draftSchema, formats, LessonDraft, plain(), prose, reviewDraft(), scoped(), canonicalText() (+11 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.05
Nodes (42): Action, enable, requalify, reset, revoke, Capacity, available, combined (+34 more)

### Community 80 - "read"
Cohesion: 0.16
Nodes (29): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+21 more)

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.10
Nodes (30): args, autoSettings(), configuration(), file, settings(), launcher(), terminal(), terminalBaseline() (+22 more)

### Community 86 - "dashboard.ts"
Cohesion: 0.14
Nodes (24): slug(), clientActivity(), display(), projectRecords(), eligible, searchTerms(), visible(), Snapshot (+16 more)

### Community 87 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 88 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 89 - "UnassignedPage"
Cohesion: 0.19
Nodes (4): .value, Item, UnassignedPage, .caution

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 94 - "check-codex.mjs"
Cohesion: 0.33
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 99 - "LessonPanelButton"
Cohesion: 0.15
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 105 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 112 - "integer"
Cohesion: 0.17
Nodes (4): Lessons, flag(), integer(), Reply

### Community 114 - "Correction"
Cohesion: 0.22
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 119 - "pilot.ts"
Cohesion: 0.20
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+3 more)

## Knowledge Gaps
- **117 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+112 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 532 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalSettings`, `ProposalEnrollment`, `UnassignedExchange`, `UnassignedView`, `DesktopSettings`, `DesktopEnrollment`, `LessonReceipt`, `Foundation`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _117 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10099573257467995 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `UnassignedPage`, `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `.plain`, `Selection`, `LessonWorkspace`, `UnassignedExchange`, `DesktopEnrollment`, `.button`, `Correction`, `LessonPanelActions`, `LessonPanelLayout`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.12535612535612536 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `Activity`, `ProposalEnrollment`, `Folder`, `Selection`, `DesktopEnrollment`, `integer`, `LessonReceipt`, `.init`, `Surface`, `UnassignedPage`, `.installation`, `LessonPanelInput`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._