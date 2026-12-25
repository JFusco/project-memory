# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 339 files · ~117,471 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2364 nodes · 7264 edges · 109 communities (79 shown, 30 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 371 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `57fb631b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- access.ts
- ProposalSettings
- LessonChannel
- Store
- .relay
- refresh.cjs
- Folder
- dashboard.ts
- pilot.ts
- inbox/provenance.ts
- validate_pr_body.cjs
- build-review.sh
- .permitted
- proposal-registry.ts
- UnassignedView
- add-client.js
- LessonReceipt
- fields
- Dashboard
- learningEpoch
- pages.js
- navigation.js
- validate.ts
- transitions.js
- AppKit
- capture/activity.ts
- Dashboard
- check-discovery.mjs
- desktop-enrollment.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- ask/review.ts
- client-details.js
- compile-styles.mjs
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- filter.ts
- filters.js
- .place
- DesktopSettings
- LessonPanelField
- desktop-resume.ts
- save-request.ts
- .init
- Foundation
- proposal-command.ts
- Bridge
- LessonPanelActions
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
- access
- LessonPanelController
- GrokCandidate
- Problem
- Correction
- architecture.mjs
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- configuration.ts
- LessonPanelPath
- DesktopEnrollment
- identity.ts
- .permits
- LocalWebView
- monitor.ts
- Surface
- cli.ts
- read
- open
- ref_node_child_process
- .installation
- GrokPrompt
- publish-refresh.cjs
- Mode
- progress
- validate_wiki_pr_body.cjs
- components.js
- LessonPanelButton
- codex/progress.ts
- Selection
- check-codex.mjs
- demo.mjs
- segments.js
- detail-html.cjs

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
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (109 total, 30 thin omitted)

### Community 0 - "access.ts"
Cohesion: 0.11
Nodes (33): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, Card, Project (+25 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.11
Nodes (7): ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.12
Nodes (8): Enrollment, desktop, proposals, LessonChannel, .current, ProposalEnrollment, .draftDestination, .reviewDestination

### Community 3 - "Store"
Cohesion: 0.21
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+19 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "Folder"
Cohesion: 0.19
Nodes (5): Folder, .current, Selection, .enrollment, .labels

### Community 7 - "dashboard.ts"
Cohesion: 0.11
Nodes (28): Peer, Submission, terminal(), approved(), desktopTitles(), approved(), timely(), Invocation (+20 more)

### Community 8 - "pilot.ts"
Cohesion: 0.12
Nodes (28): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+20 more)

### Community 9 - "inbox/provenance.ts"
Cohesion: 0.05
Nodes (110): lessonInspection(), projectPage(), panelChoice(), PanelItem, lessonSelection(), failures, reviewOnMac(), decision() (+102 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 13 - "proposal-registry.ts"
Cohesion: 0.13
Nodes (37): checkoutIdentity(), confirmedWriters(), current(), verify(), Scope, authority(), connectionStatus(), Evidence (+29 more)

### Community 14 - "UnassignedView"
Cohesion: 0.10
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "LessonReceipt"
Cohesion: 0.09
Nodes (10): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting (+2 more)

### Community 17 - "fields"
Cohesion: 0.29
Nodes (15): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, readBaseline() (+7 more)

### Community 19 - "learningEpoch"
Cohesion: 0.13
Nodes (38): lessonCall(), run(), attemptKey(), recordCandidate(), compare(), origin(), Earlier, matches() (+30 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "validate.ts"
Cohesion: 0.06
Nodes (41): engine, names, parts, require, source, Link, compile(), compiler() (+33 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.07
Nodes (8): AppKit, LocalAssets, Launch, Panel, reviewText(), show(), render(), WebKit

### Community 25 - "capture/activity.ts"
Cohesion: 0.17
Nodes (15): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, SkipReason (+7 more)

### Community 27 - "check-discovery.mjs"
Cohesion: 0.12
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.17
Nodes (35): connectDesktop(), pin(), capacity(), desktopPage(), projection(), revalidate(), snapshot(), retireDraft() (+27 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.14
Nodes (35): fingerprint(), owned(), storage(), checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop() (+27 more)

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
Cohesion: 0.14
Nodes (26): ask(), draftPanels(), Show, replacement(), savedTime(), taskMenu(), transfer(), resumeSaved() (+18 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "LessonPanelColors"
Cohesion: 0.18
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "filter.ts"
Cohesion: 0.18
Nodes (21): viewBaseline(), review(), reasons, clean(), hasCredentialAssignment(), slug(), disable(), display() (+13 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.11
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "LessonPanelField"
Cohesion: 0.15
Nodes (3): LessonPanelField, .grouped, .isFlipped

### Community 49 - "desktop-resume.ts"
Cohesion: 0.15
Nodes (13): choice(), macPanel(), reviewPanel(), windowPath, Panel, desktopHost(), Action, desktopReview() (+5 more)

### Community 50 - "save-request.ts"
Cohesion: 0.12
Nodes (21): address(), destination, flat, grouped, note, properties, replacement, saveProposal() (+13 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.12
Nodes (23): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost() (+15 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.15
Nodes (3): LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "desktop-review.ts"
Cohesion: 0.23
Nodes (21): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+13 more)

### Community 59 - ".fields"
Cohesion: 0.16
Nodes (3): GrokConfirmation, GrokPreview, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.12
Nodes (4): LessonPanelLayout, LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.09
Nodes (15): LessonPanelInput, .category, .guidance, .hintRecipients, .original, .pending, .policy, .revision (+7 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "access"
Cohesion: 0.11
Nodes (51): stamp(), Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect() (+43 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.13
Nodes (5): LessonPanelController, .editors, .hasChanges, .remaining, .values

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 70 - "Problem"
Cohesion: 0.22
Nodes (8): Refusal, invalid, Problem, invalid, missing, InstallationError, recoveryRequired, refused

### Community 71 - "Correction"
Cohesion: 0.25
Nodes (8): Correction, check, distinct, fix, .index, .message, problem, substantive

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (54): draftSchema, testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read() (+46 more)

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.14
Nodes (6): .selection, .choice, UnassignedExchange, Item, UnassignedPage, .caution

### Community 77 - "configuration.ts"
Cohesion: 0.32
Nodes (6): args, autoSettings(), configuration(), file, settings(), clients

### Community 79 - "DesktopEnrollment"
Cohesion: 0.05
Nodes (42): Action, enable, requalify, reset, revoke, Capacity, available, combined (+34 more)

### Community 80 - "identity.ts"
Cohesion: 0.13
Nodes (24): claude, draftReminder(), reminderOption(), codex, cursor, desktop, grok, terminalBaseline() (+16 more)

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
Cohesion: 0.13
Nodes (20): skill, isReview(), terminal(), manual(), trial(), workflows, [action, key, arg, native, mode, extra], cwd (+12 more)

### Community 86 - "read"
Cohesion: 0.13
Nodes (34): confirmGrok(), inspect(), proposalSession(), assertion(), execute(), verify(), confirmSubmission(), snapshot() (+26 more)

### Community 87 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 89 - "ref_node_child_process"
Cohesion: 0.15
Nodes (9): all, changes, sha, foregroundMode(), blockedModes, Host, launcher(), codexHost() (+1 more)

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 93 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 94 - "Mode"
Cohesion: 0.40
Nodes (5): Mode, confirmation, desktop, proposals, recall

### Community 95 - "progress"
Cohesion: 0.70
Nodes (5): progress(), close(), fresh(), live(), request()

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 99 - "LessonPanelButton"
Cohesion: 0.16
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 101 - "codex/progress.ts"
Cohesion: 0.12
Nodes (22): dynamicTools(), names, refusal(), registration(), empty, progressTools, receipt, text (+14 more)

### Community 103 - "check-codex.mjs"
Cohesion: 0.29
Nodes (8): check(), checkCodex(), settings(), supported, discover(), receive(), send(), matches()

### Community 106 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 114 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

## Knowledge Gaps
- **119 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+114 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 550 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `Selection`, `Correction`, `LessonWorkspace`, `UnassignedExchange`, `DesktopEnrollment`, `LessonPanelActions`, `AppKit`, `.fields`, `LessonPanelPicker`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _119 weakly-connected nodes found - possible missing edges._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11139455782312925 - nodes in this community are weakly interconnected._
- **Why does `Folder` connect `Folder` to `ProposalSettings`, `.relay`, `Selection`, `.init`, `Bridge`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.1066066066066066 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `LessonChannel`, `Folder`, `Selection`, `UnassignedExchange`, `DesktopEnrollment`, `LessonReceipt`, `.init`, `Surface`, `Bridge`, `.installation`, `LessonPanelInput`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `LessonChannel` be split into smaller, more focused modules?**
  _Cohesion score 0.11827956989247312 - nodes in this community are weakly interconnected._