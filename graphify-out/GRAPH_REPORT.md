# Graph Report - project-memory  (2026-12-24)

## Corpus Check
- 320 files · ~109,205 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2212 nodes · 6766 edges · 110 communities (80 shown, 30 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 341 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `86830a9f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- .permitted
- ProposalSettingsView
- LessonChannel
- Store
- Folder
- refresh.cjs
- access.ts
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
- baseline/review.ts
- Dashboard
- inbox/provenance.ts
- pages.js
- navigation.js
- desktop-queue.ts
- transitions.js
- AppKit
- LocalWebView
- Dashboard
- validate.ts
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
- integer
- install-dashboard.sh
- LessonLocation
- save-request.ts
- filters.js
- desktop-resume.ts
- DesktopSettings
- publish-refresh.cjs
- ProposalSettings
- .request
- .init
- Foundation
- lesson-worker.ts
- Bridge
- pilot.ts
- lessons.js
- LessonPanelText
- policy
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelLayout
- access
- LessonPanelController
- LessonPanelSurface
- agents/connection.ts
- components.js
- ref_node_fs
- proposal-protocol.ts
- inbox.js
- LessonReceipt
- hook.ts
- draft.ts
- DesktopEnrollment
- digest
- .permits
- scope.ts
- open
- Surface
- cli.ts
- dashboard.ts
- LessonMeasurement
- Activity
- UnassignedPage
- .installation
- DesktopEnrollment.Action
- .exchange
- Reader
- discover
- .validItem
- validate_wiki_pr_body.cjs
- NSObject
- monitor.ts
- detail-html.cjs
- State
- changed.mjs
- Capacity
- DesktopSettingsView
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
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (110 total, 30 thin omitted)

### Community 1 - "ProposalSettingsView"
Cohesion: 0.18
Nodes (4): ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.18
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "Store"
Cohesion: 0.23
Nodes (25): checkpoint(), details(), correct(), claim(), current(), resume(), save(), saveFor() (+17 more)

### Community 4 - "Folder"
Cohesion: 0.13
Nodes (10): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+2 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.24
Nodes (13): writeDetailHtml(), changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync } (+5 more)

### Community 6 - "access.ts"
Cohesion: 0.20
Nodes (20): fresh(), lessonChanges(), time(), lessonCheckouts(), awaitingReview(), learningEpoch(), setLearning(), cutoff() (+12 more)

### Community 7 - "save-proposal.ts"
Cohesion: 0.17
Nodes (14): destination, flat, grouped, note, properties, replacement, saveTools, text (+6 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.11
Nodes (12): cli, cwd, env, home, render, root, skill, foregroundMode() (+4 more)

### Community 9 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "read"
Cohesion: 0.22
Nodes (15): checksum(), decode(), encode(), recordProvenance(), savedProvenance(), Candidate, candidates(), connectInventoryRecall() (+7 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.12
Nodes (44): connectWriter(), bind(), select(), contention(), Installation, measurementBinding(), currentContributors(), proposalSender() (+36 more)

### Community 14 - "UnassignedView"
Cohesion: 0.10
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "codex/terminal.ts"
Cohesion: 0.13
Nodes (21): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), approved() (+13 more)

### Community 17 - "baseline/review.ts"
Cohesion: 0.30
Nodes (14): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, readBaseline() (+6 more)

### Community 19 - "inbox/provenance.ts"
Cohesion: 0.15
Nodes (28): PanelItem, Correction, savedId(), storedCard(), decideLesson(), LessonChoice, dismissGroup(), Measurement (+20 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "desktop-queue.ts"
Cohesion: 0.07
Nodes (84): reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar(), desktopSavePair(), inspectDesktop() (+76 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.10
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 27 - "validate.ts"
Cohesion: 0.05
Nodes (83): lessonCall(), attemptKey(), recordCandidate(), compare(), DraftProposal, draftSchema, Field, Guidance (+75 more)

### Community 30 - "clients.js"
Cohesion: 0.48
Nodes (5): clientHealth(), clients, clientTable(), connections(), savedAccess()

### Community 31 - "ProposalProcess"
Cohesion: 0.14
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.16
Nodes (15): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), check() (+7 more)

### Community 35 - "activity.js"
Cohesion: 0.20
Nodes (12): activity, activityPane(), client(), dashboard(), displayTask(), eventNames, explore(), omitLabels (+4 more)

### Community 36 - "identity.ts"
Cohesion: 0.21
Nodes (18): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved() (+10 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "integer"
Cohesion: 0.20
Nodes (4): .value, flag(), integer(), Reply

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (6): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange

### Community 44 - "save-request.ts"
Cohesion: 0.10
Nodes (34): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+26 more)

### Community 46 - "desktop-resume.ts"
Cohesion: 0.13
Nodes (15): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), examples (+7 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.18
Nodes (4): DesktopSettings, .active, .visible, .entry

### Community 48 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 49 - "ProposalSettings"
Cohesion: 0.18
Nodes (4): ProposalSettings, .live, .report, .agents

### Community 52 - "Foundation"
Cohesion: 0.12
Nodes (8): CryptoKit, Darwin, Foundation, InstallationError, recoveryRequired, refused, InstallDashboard, Security

### Community 53 - "lesson-worker.ts"
Cohesion: 0.17
Nodes (16): lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost(), accept() (+8 more)

### Community 54 - "Bridge"
Cohesion: 0.15
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 55 - "pilot.ts"
Cohesion: 0.20
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+3 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.05
Nodes (20): .values, LessonPanelPath, LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas (+12 more)

### Community 58 - "policy"
Cohesion: 0.15
Nodes (20): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+12 more)

### Community 59 - ".relay"
Cohesion: 0.16
Nodes (6): Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.19
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.08
Nodes (22): .hasChanges, Correction, check, distinct, fix, .index, .message, problem (+14 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.17
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelLayout"
Cohesion: 0.12
Nodes (5): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds, LessonPanelLayout

### Community 67 - "access"
Cohesion: 0.20
Nodes (27): stamp(), owner(), resumeFor(), run(), autosave(), Binding, choose(), requireConnection() (+19 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.10
Nodes (4): LessonPanelController, .editors, .remaining, LessonPanelActions

### Community 69 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (6): LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 70 - "agents/connection.ts"
Cohesion: 0.11
Nodes (39): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+31 more)

### Community 71 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 72 - "ref_node_fs"
Cohesion: 0.28
Nodes (5): skill, defaultHome(), operations, serveViewer(), recover()

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (54): testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining() (+46 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "LessonReceipt"
Cohesion: 0.18
Nodes (9): .selection, DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy (+1 more)

### Community 77 - "hook.ts"
Cohesion: 0.18
Nodes (9): claude, codex, cursor, desktop, grok, clients, normalize(), baselineContext() (+1 more)

### Community 78 - "draft.ts"
Cohesion: 0.10
Nodes (39): panelChoice(), decision(), Display, Host, Offer, reviewUnassigned(), Selection, Decision (+31 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.16
Nodes (13): Action, enable, requalify, reset, revoke, Change, DesktopEnrollment, Entry (+5 more)

### Community 80 - "digest"
Cohesion: 0.27
Nodes (13): lessonInspection(), inspect(), projectPage(), fingerprint(), lessonDestination(), lessonSelection(), failures, reviewOnMac() (+5 more)

### Community 82 - "scope.ts"
Cohesion: 0.18
Nodes (27): inboxFull(), dismissProposal(), previewInbox(), attested(), currentCheckout(), decisionTime(), ProposalHost, sample() (+19 more)

### Community 83 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 84 - "Surface"
Cohesion: 0.26
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.10
Nodes (29): approvalDirectory(), args, autoSettings(), baselineConfig(), configuration(), file, settings(), launcher() (+21 more)

### Community 86 - "dashboard.ts"
Cohesion: 0.11
Nodes (35): viewBaseline(), refresh(), reasons, checkoutName(), clean(), fields(), hasCredentialAssignment(), slug() (+27 more)

### Community 87 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 89 - "UnassignedPage"
Cohesion: 0.29
Nodes (3): Item, UnassignedPage, .caution

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 91 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 92 - ".exchange"
Cohesion: 0.21
Nodes (4): .choice, Selection, .draftDestination, UnassignedExchange

### Community 94 - "discover"
Cohesion: 0.47
Nodes (4): discover(), receive(), send(), matches()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 98 - "monitor.ts"
Cohesion: 0.33
Nodes (6): Approval, Baseline, monitorScope(), Sample, sampleLessons(), State

### Community 99 - "detail-html.cjs"
Cohesion: 0.38
Nodes (4): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), createDetailIndex()

### Community 100 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 101 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

### Community 103 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

## Knowledge Gaps
- **115 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+110 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 510 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalEnrollment`, `SignedInstallation`, `LessonReceipt`, `UnassignedView`, `DesktopSettings`, `DesktopEnrollment`, `ProposalSettings`, `.request`, `Foundation`, `.exchange`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _115 weakly-connected nodes found - possible missing edges._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.13105413105413105 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettingsView`, `LessonPanelLayout`, `LessonPanelController`, `integer`, `.exchange`, `ProposalSettings`, `Foundation`, `LessonMeasurement`, `AppKit`, `LessonWorkspace`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `ref_node_child_process` be split into smaller, more focused modules?**
  _Cohesion score 0.10869565217391304 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelController` connect `LessonPanelController` to `NSObject`, `LessonPanelLayout`, `LessonMeasurement`, `AppKit`, `LessonPanelText`, `LessonWorkspace`, `LessonPanelInput`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `proposal-registry.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11981297486849796 - nodes in this community are weakly interconnected._