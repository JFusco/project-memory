# Graph Report - project-memory  (2026-12-24)

## Corpus Check
- 320 files · ~109,062 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2215 nodes · 6771 edges · 111 communities (83 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 341 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `120b2df0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- card.ts
- ProposalSettings
- LessonChannel
- access.ts
- Folder
- refresh.cjs
- compatibility.ts
- save-proposal.ts
- ref_node_child_process
- Panel
- validate_pr_body.cjs
- build-review.sh
- read
- proposal-registry.ts
- UnassignedView
- add-client.js
- codex/terminal.ts
- fields
- Dashboard
- inbox/provenance.ts
- pages.js
- navigation.js
- desktop-enrollment.ts
- transitions.js
- AppKit
- LocalWebView
- Dashboard
- identity
- LessonWorkspace
- compile-styles.mjs
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- identity.ts
- client-details.js
- ProposalEnrollment
- SignedInstallation
- desktop-queue.ts
- install-dashboard.sh
- .directory
- save-request.ts
- filters.js
- desktop-resume.ts
- DesktopSettings
- publish-refresh.cjs
- conversation
- .request
- .init
- Foundation
- proposal-command.ts
- Bridge
- .installation
- lessons.js
- LessonPanelText
- observe.ts
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalSeal
- LessonPanelLayout
- access
- LessonPanelController
- LessonPanelSurface
- agents/connection.ts
- components.js
- desktop-review.ts
- proposal-protocol.ts
- ProposalInstallation
- inbox.js
- LessonReceipt
- digest
- draft.ts
- DesktopEnrollment
- inbox/review.ts
- .permits
- scope.ts
- open
- Surface
- cli.ts
- policy
- LessonMeasurement
- demo.mjs
- UnassignedReview
- CodexDesktopInstallation
- DesktopEnrollment.Action
- .exchange
- LessonLocation
- check-codex.mjs
- learningEpoch
- validate_wiki_pr_body.cjs
- NSObject
- Problem
- detail-html.cjs
- State
- Action
- Capacity
- lessonCommand
- segments.js
- architecture.mjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 78 edges
2. `digest()` - 72 edges
3. `Store` - 72 edges
4. `learningEpoch()` - 51 edges
5. `access()` - 47 edges
6. `LessonPanelInput` - 42 edges
7. `policy()` - 42 edges
8. `fields()` - 39 edges
9. `read()` - 35 edges
10. `LessonPanelController` - 34 edges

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

## Communities (111 total, 28 thin omitted)

### Community 0 - "card.ts"
Cohesion: 0.26
Nodes (14): DraftScope, canonicalCard(), inboxCard(), pendingRows, storedCard(), uuid, confirmPrivateLesson(), reviewedWording() (+6 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.10
Nodes (8): ProposalSettings, .live, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.16
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "access.ts"
Cohesion: 0.23
Nodes (26): checkpoint(), details(), correct(), claim(), current(), resume(), save(), saveFor() (+18 more)

### Community 4 - "Folder"
Cohesion: 0.17
Nodes (7): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels

### Community 5 - "refresh.cjs"
Cohesion: 0.24
Nodes (13): writeDetailHtml(), changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync } (+5 more)

### Community 6 - "compatibility.ts"
Cohesion: 0.34
Nodes (10): catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), initializeLearning(), hasProvenance(), initializeProvenance(), ensureSkipCounts() (+2 more)

### Community 7 - "save-proposal.ts"
Cohesion: 0.22
Nodes (8): destination, flat, grouped, note, properties, replacement, saveTools, text

### Community 8 - "ref_node_child_process"
Cohesion: 0.16
Nodes (11): all, changes, sha, foregroundMode(), blockedModes, Host, launcher(), terminal() (+3 more)

### Community 9 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "read"
Cohesion: 0.13
Nodes (26): Decision, saveUnassigned(), verify(), connectWriter(), bind(), select(), contention(), Candidate (+18 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.12
Nodes (44): confirmedWriters(), current(), verify(), Scope, setLearning(), approve(), changeEnrollment(), manageWriters() (+36 more)

### Community 14 - "UnassignedView"
Cohesion: 0.10
Nodes (10): DraftRows, .isFlipped, Focus, back, next, previous, refresh, UnassignedView (+2 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "codex/terminal.ts"
Cohesion: 0.13
Nodes (20): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), approved() (+12 more)

### Community 17 - "fields"
Cohesion: 0.27
Nodes (16): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, readBaseline() (+8 more)

### Community 19 - "inbox/provenance.ts"
Cohesion: 0.18
Nodes (23): LessonDraft, savedId(), decideLesson(), dismissGroup(), completeGroup(), consumeCopies(), Membership, checksum() (+15 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "desktop-enrollment.ts"
Cohesion: 0.20
Nodes (30): connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate(), snapshot() (+22 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.11
Nodes (3): AppKit, render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 27 - "identity"
Cohesion: 0.06
Nodes (80): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), DraftProposal, Field (+72 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.14
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.18
Nodes (12): environment(), sample(), check(), supported(), check(), checkGrok(), healthy(), output() (+4 more)

### Community 35 - "activity.js"
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "identity.ts"
Cohesion: 0.22
Nodes (17): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved() (+9 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 39 - "SignedInstallation"
Cohesion: 0.15
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "desktop-queue.ts"
Cohesion: 0.16
Nodes (32): owned(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), localPair() (+24 more)

### Community 42 - ".directory"
Cohesion: 0.15
Nodes (3): Receipt, verifiedHash(), DashboardExchange

### Community 44 - "save-request.ts"
Cohesion: 0.09
Nodes (42): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+34 more)

### Community 46 - "desktop-resume.ts"
Cohesion: 0.13
Nodes (14): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), examples, Pick (+6 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.20
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 49 - "conversation"
Cohesion: 0.28
Nodes (12): stamp(), attempt(), close(), finish(), method(), forProject(), conversation(), call() (+4 more)

### Community 52 - "Foundation"
Cohesion: 0.20
Nodes (5): CryptoKit, Darwin, Foundation, InstallDashboard, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.19
Nodes (14): approvalDirectory(), authorizedLessonHost(), accept(), live(), present(), { raw, cancelled, deadline, host }, Action, actions (+6 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.05
Nodes (19): LessonPanelPath, LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error (+11 more)

### Community 58 - "observe.ts"
Cohesion: 0.17
Nodes (17): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+9 more)

### Community 59 - ".relay"
Cohesion: 0.09
Nodes (8): LessonPeer, Launch, Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.13
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.07
Nodes (22): Correction, check, distinct, fix, .index, .message, problem, substantive (+14 more)

### Community 64 - "ProposalSeal"
Cohesion: 0.29
Nodes (3): hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelLayout"
Cohesion: 0.09
Nodes (7): .editors, LessonPanelActions, LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds, LessonPanelLayout

### Community 67 - "access"
Cohesion: 0.14
Nodes (35): owner(), resumeFor(), title(), autosave(), Binding, catalog(), choices(), choose() (+27 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.12
Nodes (4): LessonPanelController, .hasChanges, .remaining, .values

### Community 69 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (6): LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 70 - "agents/connection.ts"
Cohesion: 0.11
Nodes (32): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+24 more)

### Community 71 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 72 - "desktop-review.ts"
Cohesion: 0.21
Nodes (22): reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar(), desktopSavePair(), inspectDesktop() (+14 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.06
Nodes (59): execute(), cancel(), dispatch(), input, output, draftSchema, testDescriptor(), inventoryGit() (+51 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 77 - "digest"
Cohesion: 0.14
Nodes (15): claude, codex, cursor, desktop, grok, clients, hook(), normalize() (+7 more)

### Community 78 - "draft.ts"
Cohesion: 0.15
Nodes (21): PanelItem, decision(), Display, Host, Offer, reviewUnassigned(), fresh(), Selection (+13 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.23
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "inbox/review.ts"
Cohesion: 0.17
Nodes (18): lessonInspection(), inspect(), projectPage(), panelChoice(), lessonSelection(), failures, reviewOnMac(), Correction (+10 more)

### Community 82 - "scope.ts"
Cohesion: 0.28
Nodes (18): dismissProposal(), membership(), pendingGroups(), previewInbox(), pendingPage(), attested(), currentCheckout(), decisionTime() (+10 more)

### Community 83 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 84 - "Surface"
Cohesion: 0.26
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.09
Nodes (32): skill, desktopReview(), args, autoSettings(), baselineConfig(), configuration(), file, settings() (+24 more)

### Community 86 - "policy"
Cohesion: 0.14
Nodes (25): review(), workflows, reasons, clean(), hasCredentialAssignment(), slug(), configure(), disable() (+17 more)

### Community 87 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 88 - "demo.mjs"
Cohesion: 0.18
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 89 - "UnassignedReview"
Cohesion: 0.14
Nodes (5): Item, UnassignedPage, .caution, UnassignedReview, .editing

### Community 91 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 92 - ".exchange"
Cohesion: 0.20
Nodes (5): .selection, .choice, Selection, .draftDestination, UnassignedExchange

### Community 93 - "LessonLocation"
Cohesion: 0.35
Nodes (3): Installed, LessonLocation, FileIdentity

### Community 94 - "check-codex.mjs"
Cohesion: 0.33
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 95 - "learningEpoch"
Cohesion: 0.20
Nodes (18): fingerprint(), lessonChanges(), time(), checkoutName(), lessonCheckouts(), inboxFull(), retainedReports, retainedWhere (+10 more)

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 98 - "Problem"
Cohesion: 0.29
Nodes (6): Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 99 - "detail-html.cjs"
Cohesion: 0.38
Nodes (4): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), createDetailIndex()

### Community 100 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 101 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

### Community 103 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 106 - "lessonCommand"
Cohesion: 0.80
Nodes (6): lessonCommand(), accept(), cancel(), display(), finish(), write()

## Knowledge Gaps
- **115 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+110 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 510 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalSettings`, `ProposalEnrollment`, `SignedInstallation`, `LessonReceipt`, `DesktopSettings`, `DesktopEnrollment`, `.request`, `Foundation`, `UnassignedReview`, `.exchange`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _115 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.10099573257467995 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelLayout`, `LessonPanelController`, `.exchange`, `LessonMeasurement`, `AppKit`, `LessonWorkspace`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `read` be split into smaller, more focused modules?**
  _Cohesion score 0.13109243697478992 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelController` connect `LessonPanelController` to `NSObject`, `LessonPanelLayout`, `LessonMeasurement`, `AppKit`, `LessonPanelText`, `LessonWorkspace`, `LessonPanelInput`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `proposal-registry.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11779448621553884 - nodes in this community are weakly interconnected._