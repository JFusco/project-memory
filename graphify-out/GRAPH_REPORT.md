# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 330 files · ~113,137 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2285 nodes · 6995 edges · 114 communities (87 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 346 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a5841f76`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- summaries.ts
- ProposalSettings
- LessonChannel
- access.ts
- Folder
- publish-refresh.cjs
- scope.ts
- codex/terminal.ts
- ref_node_child_process
- inbox/provenance.ts
- validate_pr_body.cjs
- build-review.sh
- confirmed-writers.ts
- proposal-registry.ts
- UnassignedView
- add-client.js
- LessonReceipt
- dashboard.ts
- Dashboard
- lessons/recall.ts
- pages.js
- navigation.js
- validate.ts
- transitions.js
- AppKit
- observe.ts
- Dashboard
- store/read.ts
- desktop-enrollment.ts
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
- .directory
- hook.ts
- filters.js
- agents/connection.ts
- DesktopSettings
- LessonPanelField
- check-discovery.mjs
- save-request.ts
- .init
- Foundation
- proposal-command.ts
- Bridge
- conversation.ts
- lessons.js
- LessonPanelText
- verify.ts
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelSurface
- sessions/connection.ts
- LessonPanelController
- pilot.ts
- proposal-writers.ts
- learningEpoch
- ref_node_path
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- grants.ts
- draft.ts
- DesktopEnrollment
- desktop-review.ts
- .permits
- LocalWebView
- LessonLocation
- Surface
- cli.ts
- digest
- demo.mjs
- .installation
- Correction
- CodexDesktopInstallation
- NSObject
- sharing/review.ts
- access
- check-codex.mjs
- LessonPanelLayout
- validate_wiki_pr_body.cjs
- save-proposal.ts
- reply.ts
- LessonPanelButton
- desktopPilot
- configuration.ts
- Selection
- Problem
- open
- segments.js
- draft-reminder.ts
- LessonPanelActions
- LessonPanelPath

## God Nodes (most connected - your core abstractions)
1. `identity()` - 81 edges
2. `digest()` - 76 edges
3. `Store` - 76 edges
4. `access()` - 54 edges
5. `learningEpoch()` - 51 edges
6. `LessonPanelInput` - 48 edges
7. `policy()` - 44 edges
8. `fields()` - 40 edges
9. `Identity` - 37 edges
10. `read()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `verify()` --indirect_call--> `group()`  [INFERRED]
  server/projects/confirmed-writers.ts → scripts/mac/dashboard/Web/components.js
- `apply()` --indirect_call--> `stamp()`  [INFERRED]
  server/projects/desktop-enrollment.ts → scripts/mac/dashboard/connection-sample.mjs
- `.values` --references--> `LessonPanelText`  [INFERRED]
  scripts/mac/dashboard/Native/LessonPanel.swift → scripts/mac/dashboard/Native/LessonPanelText.swift
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (114 total, 27 thin omitted)

### Community 0 - "summaries.ts"
Cohesion: 0.18
Nodes (17): lessonChanges(), time(), checkoutName(), lessonCheckouts(), recordProof(), retainedReports, retainedWhere, lessonSummaries() (+9 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.10
Nodes (9): ProposalEnrollment, ProposalSettings, .live, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView (+1 more)

### Community 2 - "LessonChannel"
Cohesion: 0.16
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.19
Nodes (30): record(), checkpoint(), details(), correct(), claim(), current(), stageDraft(), resume() (+22 more)

### Community 4 - "Folder"
Cohesion: 0.17
Nodes (7): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (35): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+27 more)

### Community 6 - "scope.ts"
Cohesion: 0.15
Nodes (33): lessonInspection(), inspect(), projectPage(), lessonSelection(), failures, reviewOnMac(), fresh(), inboxFull() (+25 more)

### Community 7 - "codex/terminal.ts"
Cohesion: 0.14
Nodes (20): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), approved() (+12 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.17
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "inbox/provenance.ts"
Cohesion: 0.17
Nodes (22): Correction, LessonDraft, savedId(), decideLesson(), LessonChoice, dismissGroup(), Measurement, consumeCopies() (+14 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "confirmed-writers.ts"
Cohesion: 0.20
Nodes (18): connectWriter(), bind(), select(), contention(), attested(), ProposalHost, submitProposal(), expected() (+10 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.18
Nodes (27): proposalSender(), setLearning(), approve(), changeEnrollment(), manageWriters(), publish(), interruptedRemoval(), membershipView() (+19 more)

### Community 14 - "UnassignedView"
Cohesion: 0.08
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "LessonReceipt"
Cohesion: 0.09
Nodes (10): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting (+2 more)

### Community 17 - "dashboard.ts"
Cohesion: 0.13
Nodes (37): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+29 more)

### Community 19 - "lessons/recall.ts"
Cohesion: 0.27
Nodes (16): lessonCall(), attemptKey(), recordCandidate(), localHints(), recall(), retained(), Selection, readShare() (+8 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "validate.ts"
Cohesion: 0.10
Nodes (23): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+15 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.09
Nodes (7): AppKit, Launch, Panel, reviewText(), show(), render(), WebKit

### Community 25 - "observe.ts"
Cohesion: 0.15
Nodes (18): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+10 more)

### Community 27 - "store/read.ts"
Cohesion: 0.28
Nodes (12): catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), initializeDrafts(), initializeLearning(), hasProvenance(), initializeProvenance() (+4 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.18
Nodes (32): connectDesktop(), pin(), capacity(), desktopPage(), projection(), snapshot(), desktopCard(), fingerprint() (+24 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.23
Nodes (18): verify(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), localPair() (+10 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.14
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.19
Nodes (12): environment(), sample(), check(), supported(), check(), checkGrok(), healthy(), output() (+4 more)

### Community 35 - "activity.js"
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "identity.ts"
Cohesion: 0.11
Nodes (35): choice(), macPanel(), reviewPanel(), windowPath, ask(), draftPanels(), Panel, Show (+27 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 39 - "SignedInstallation"
Cohesion: 0.15
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.18
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - ".directory"
Cohesion: 0.15
Nodes (3): Receipt, verifiedHash(), DashboardExchange

### Community 44 - "hook.ts"
Cohesion: 0.17
Nodes (12): automated(), claude, reminderOption(), codex, cursor, desktop, grok, hook() (+4 more)

### Community 46 - "agents/connection.ts"
Cohesion: 0.19
Nodes (17): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+9 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.11
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "LessonPanelField"
Cohesion: 0.15
Nodes (3): LessonPanelField, .grouped, .isFlipped

### Community 49 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 50 - "save-request.ts"
Cohesion: 0.20
Nodes (13): address(), saveProposal(), Address, Attempt, Frame, reply(), saveRequest(), abort() (+5 more)

### Community 52 - "Foundation"
Cohesion: 0.20
Nodes (5): CryptoKit, Darwin, Foundation, InstallDashboard, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.11
Nodes (26): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), PanelItem (+18 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 55 - "conversation.ts"
Cohesion: 0.13
Nodes (20): attempt(), close(), finish(), method(), Notice, Probe, Sample, Selection (+12 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.15
Nodes (3): LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "verify.ts"
Cohesion: 0.30
Nodes (10): compare(), Signal, origin(), Earlier, matches(), Rule, ruleIdentity(), Target (+2 more)

### Community 59 - ".relay"
Cohesion: 0.10
Nodes (7): LessonPeer, Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.09
Nodes (15): .hasChanges, LessonPanelInput, .category, .guidance, .hintRecipients, .original, .pending, .policy (+7 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (8): LessonPanelLayout, LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "sessions/connection.ts"
Cohesion: 0.16
Nodes (25): owner(), resumeFor(), title(), autosave(), Binding, catalog(), choices(), choose() (+17 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.14
Nodes (4): LessonPanelController, .editors, .remaining, .values

### Community 69 - "pilot.ts"
Cohesion: 0.17
Nodes (21): correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout(), draftWorkspace() (+13 more)

### Community 70 - "proposal-writers.ts"
Cohesion: 0.34
Nodes (12): checkoutRevision(), ProposalRecipient, recipientKey(), validRecipient(), Consent, current(), initialWriters(), insert() (+4 more)

### Community 71 - "learningEpoch"
Cohesion: 0.47
Nodes (7): reader(), eligible(), Proposal, withSource(), Source, learningEpoch(), authorize()

### Community 72 - "ref_node_path"
Cohesion: 0.16
Nodes (20): verify(), visit(), skill, owned(), storage(), checkSidecars(), stat(), storeFile() (+12 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (60): ReviewConnection, serveResume(), disconnect(), release(), send(), draftSchema, testDescriptor(), inventoryGit() (+52 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.14
Nodes (6): .selection, .choice, UnassignedExchange, Item, UnassignedPage, .caution

### Community 77 - "grants.ts"
Cohesion: 0.32
Nodes (11): clearGrants(), key(), permission(), permissionSummary(), Recipient, setPermission(), automaticRecipient(), recipients (+3 more)

### Community 78 - "draft.ts"
Cohesion: 0.14
Nodes (26): DraftScope, formats, lessonDraft(), plain(), prose, reviewDraft(), scoped(), canonicalCard() (+18 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.05
Nodes (42): Action, enable, requalify, reset, revoke, Capacity, available, combined (+34 more)

### Community 80 - "desktop-review.ts"
Cohesion: 0.14
Nodes (33): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+25 more)

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "LessonLocation"
Cohesion: 0.35
Nodes (3): Installed, LessonLocation, FileIdentity

### Community 84 - "Surface"
Cohesion: 0.26
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.13
Nodes (25): launcher(), terminal(), terminalBaseline(), manual(), isProposal(), clear(), ownerGone(), baselineContext() (+17 more)

### Community 86 - "digest"
Cohesion: 0.16
Nodes (22): verify(), Candidate, candidates(), connectInventoryRecall(), inspect(), Selection, digest(), reservationTimeout() (+14 more)

### Community 87 - "demo.mjs"
Cohesion: 0.18
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 89 - "Correction"
Cohesion: 0.14
Nodes (9): Correction, check, distinct, fix, .index, .message, problem, substantive (+1 more)

### Community 92 - "sharing/review.ts"
Cohesion: 0.40
Nodes (8): Card, Project, approveShare(), decision(), invalidate(), revokeShare(), hasShares(), initializeShares()

### Community 93 - "access"
Cohesion: 0.44
Nodes (9): stamp(), run(), conversation(), call(), close(), context(), observe(), transaction() (+1 more)

### Community 94 - "check-codex.mjs"
Cohesion: 0.33
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "save-proposal.ts"
Cohesion: 0.22
Nodes (8): destination, flat, grouped, note, properties, replacement, saveTools, text

### Community 98 - "reply.ts"
Cohesion: 0.39
Nodes (8): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present()

### Community 99 - "LessonPanelButton"
Cohesion: 0.15
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 100 - "desktopPilot"
Cohesion: 0.39
Nodes (6): desktopPilot(), advance(), finish(), hostTurn(), request(), consultation()

### Community 101 - "configuration.ts"
Cohesion: 0.32
Nodes (6): args, autoSettings(), configuration(), file, settings(), clients

### Community 102 - "Selection"
Cohesion: 0.23
Nodes (4): Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 105 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 108 - "draft-reminder.ts"
Cohesion: 0.70
Nodes (3): draftReminder(), delegated(), claimReminder()

## Knowledge Gaps
- **117 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+112 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 529 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalSettings`, `SignedInstallation`, `UnassignedExchange`, `UnassignedView`, `DesktopSettings`, `LessonReceipt`, `DesktopEnrollment`, `Foundation`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _117 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10220673635307782 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `LessonPanelActions`, `LessonPanelSurface`, `ProposalSettings`, `LessonPanelController`, `Selection`, `LessonWorkspace`, `UnassignedExchange`, `DesktopEnrollment`, `Correction`, `LessonPanelLayout`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.0660377358490566 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `ProposalInstallation`, `ProposalSettings`, `Folder`, `Selection`, `.directory`, `UnassignedExchange`, `LessonReceipt`, `.permits`, `.init`, `Bridge`, `CodexDesktopInstallation`, `LessonPanelInput`, `ProposalProcess`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `scope.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1484848484848485 - nodes in this community are weakly interconnected._