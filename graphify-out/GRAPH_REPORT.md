# Graph Report - project-memory  (2026-12-24)

## Corpus Check
- 327 files · ~111,791 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2268 nodes · 6901 edges · 117 communities (89 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 345 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `085389b5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- summaries.ts
- ProposalSettings
- LessonChannel
- bind.ts
- Folder
- refresh.cjs
- .permitted
- agents/connection.ts
- ref_node_child_process
- digest
- validate_pr_body.cjs
- build-review.sh
- learningEpoch
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- fields
- Dashboard
- access.ts
- pages.js
- navigation.js
- compile.ts
- transitions.js
- AppKit
- contract.ts
- Dashboard
- compatibility.ts
- desktop-review.ts
- desktop-queue.ts
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- save-review.ts
- client-details.js
- compile-styles.mjs
- SignedInstallation
- LessonPanelColors
- install-dashboard.sh
- LessonLocation
- LessonMeasurement
- filters.js
- serveResume
- DesktopSettings
- LessonPanelField
- check-discovery.mjs
- LessonReceipt
- .init
- Foundation
- proposal-command.ts
- Bridge
- attempt.ts
- lessons.js
- LessonPanelText
- .place
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelSurface
- identity.ts
- LessonPanelController
- pilot.ts
- measure.ts
- DesktopSettingsView
- ref_node_path
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- proposals.ts
- draft.ts
- DesktopEnrollment
- desktop-recovery.ts
- .permits
- LocalWebView
- publish-refresh.cjs
- Surface
- identity
- read
- demo.mjs
- components.js
- UnassignedPage
- .installation
- NSObject
- detail-html.cjs
- suggestion.ts
- check-codex.mjs
- LessonPanelLayout
- validate_wiki_pr_body.cjs
- inventoryGit
- proposal-frame.ts
- LessonPanelButton
- proposal-stream.ts
- State
- ProposalEnrollment
- Panel
- open
- Capacity
- segments.js
- DesktopEnrollment.Action
- lessonCommand
- attempt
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
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (117 total, 28 thin omitted)

### Community 0 - "summaries.ts"
Cohesion: 0.30
Nodes (12): lessonChanges(), time(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries(), prose(), timestamp() (+4 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.12
Nodes (8): ProposalSettings, .live, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.16
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "bind.ts"
Cohesion: 0.11
Nodes (42): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+34 more)

### Community 4 - "Folder"
Cohesion: 0.11
Nodes (13): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+5 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 7 - "agents/connection.ts"
Cohesion: 0.06
Nodes (55): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), Approval (+47 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.17
Nodes (8): all, changes, sha, foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 9 - "digest"
Cohesion: 0.10
Nodes (49): lessonInspection(), projectPage(), panelChoice(), PanelItem, lessonSelection(), failures, reviewOnMac(), Correction (+41 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "learningEpoch"
Cohesion: 0.15
Nodes (38): inboxFull(), connectWriter(), contention(), dismissProposal(), pendingGroups(), previewInbox(), attested(), currentCheckout() (+30 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.18
Nodes (26): proposalSender(), setLearning(), approve(), changeEnrollment(), manageWriters(), publish(), interruptedRemoval(), membershipView() (+18 more)

### Community 14 - "UnassignedView"
Cohesion: 0.10
Nodes (10): DraftRows, .isFlipped, Focus, back, next, previous, refresh, UnassignedView (+2 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "fields"
Cohesion: 0.12
Nodes (38): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+30 more)

### Community 19 - "access.ts"
Cohesion: 0.10
Nodes (50): lessonCall(), run(), attemptKey(), recordCandidate(), compare(), Observation, Signal, Notice (+42 more)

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
Cohesion: 0.20
Nodes (8): Field, guidanceSchema, narrative, receiptSchema, Shape, signalSchema, Value, version

### Community 27 - "compatibility.ts"
Cohesion: 0.49
Nodes (7): catalog(), supportedLayouts(), initializeDiscovery(), initializeLearning(), ensureSkipCounts(), initialize(), initializeSelection()

### Community 28 - "desktop-review.ts"
Cohesion: 0.15
Nodes (39): Host, Decision, saveUnassigned(), connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft (+31 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.23
Nodes (18): verify(), checkCompatibility(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity() (+10 more)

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

### Community 36 - "save-review.ts"
Cohesion: 0.13
Nodes (23): choice(), macPanel(), reviewPanel(), windowPath, ask(), Panel, Show, replacement() (+15 more)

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

### Community 44 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 46 - "serveResume"
Cohesion: 0.32
Nodes (5): ReviewConnection, serveResume(), disconnect(), release(), send()

### Community 47 - "DesktopSettings"
Cohesion: 0.18
Nodes (4): DesktopSettings, .active, .visible, .entry

### Community 48 - "LessonPanelField"
Cohesion: 0.15
Nodes (3): LessonPanelField, .grouped, .isFlipped

### Community 49 - "check-discovery.mjs"
Cohesion: 0.15
Nodes (12): handle, load(), loads, _meta, missing, request(), resolve(), draft (+4 more)

### Community 50 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.20
Nodes (14): approvalDirectory(), authorizedLessonHost(), accept(), live(), present(), { raw, cancelled, deadline, host }, Action, actions (+6 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 55 - "attempt.ts"
Cohesion: 0.20
Nodes (12): Probe, Sample, Selection, used, bucket(), counters(), forProject(), Grade (+4 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.14
Nodes (4): .values, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 59 - ".relay"
Cohesion: 0.17
Nodes (6): Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.08
Nodes (21): Correction, check, distinct, fix, .index, .message, substantive, LessonPanelInput (+13 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.17
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.09
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "identity.ts"
Cohesion: 0.16
Nodes (33): owner(), resumeFor(), title(), Identity, autosave(), Binding, catalog(), choices() (+25 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.14
Nodes (4): LessonPanelController, .editors, .hasChanges, .remaining

### Community 69 - "pilot.ts"
Cohesion: 0.06
Nodes (52): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+44 more)

### Community 70 - "measure.ts"
Cohesion: 0.31
Nodes (9): testDescriptor(), manifestLimit, manifests(), compareInventory(), included(), inventory(), measureInventory(), Outcome (+1 more)

### Community 72 - "ref_node_path"
Cohesion: 0.11
Nodes (30): verify(), visit(), skill, verify(), bind(), select(), owned(), storage() (+22 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.25
Nodes (14): desktopCall(), desktopDraft, WorkspaceFilter, record(), capabilities(), client(), version(), badRequest (+6 more)

### Community 74 - "LessonWorkspace"
Cohesion: 0.14
Nodes (3): LessonWorkspace, UnassignedReview, .editing

### Community 75 - "inbox.js"
Cohesion: 0.17
Nodes (10): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessonPane(), lessons(), problemPreview(), lessonOutcomes (+2 more)

### Community 76 - "UnassignedExchange"
Cohesion: 0.25
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "proposals.ts"
Cohesion: 0.27
Nodes (11): hintContent(), inventoryHint, ProposalMode, ProposalReply, serveSuggestions(), connected(), disconnect(), drain() (+3 more)

### Community 78 - "draft.ts"
Cohesion: 0.10
Nodes (36): decision(), Display, Host, Offer, reviewUnassigned(), fresh(), Selection, DraftScope (+28 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.16
Nodes (13): Action, enable, requalify, reset, revoke, Change, DesktopEnrollment, Entry (+5 more)

### Community 80 - "desktop-recovery.ts"
Cohesion: 0.24
Nodes (17): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+9 more)

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "identity"
Cohesion: 0.06
Nodes (56): claude, reminderOption(), codex, approved(), args, autoSettings(), configuration(), file (+48 more)

### Community 86 - "read"
Cohesion: 0.33
Nodes (8): inspect(), connectInventoryRecall(), inspect(), reservationTimeout(), capabilities(), read(), Snapshot, projects()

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

### Community 92 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 93 - "suggestion.ts"
Cohesion: 0.25
Nodes (7): draftSchema, argumentsForSuggestion(), fieldError, instructions, properties, receipt, required

### Community 94 - "check-codex.mjs"
Cohesion: 0.23
Nodes (11): check(), checkCodex(), settings(), discover(), receive(), send(), matches(), stamp() (+3 more)

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "inventoryGit"
Cohesion: 0.54
Nodes (8): inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining(), text()

### Community 98 - "proposal-frame.ts"
Cohesion: 0.36
Nodes (6): decode(), Fields, only(), proposalFrames(), requestId(), uniqueJson()

### Community 99 - "LessonPanelButton"
Cohesion: 0.15
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 100 - "proposal-stream.ts"
Cohesion: 0.33
Nodes (5): execute(), cancel(), dispatch(), input, output

### Community 101 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 102 - "ProposalEnrollment"
Cohesion: 0.18
Nodes (5): ProposalEnrollment, Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 105 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 106 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 108 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 112 - "lessonCommand"
Cohesion: 0.80
Nodes (6): lessonCommand(), accept(), cancel(), display(), finish(), write()

### Community 113 - "attempt"
Cohesion: 0.60
Nodes (4): attempt(), close(), finish(), method()

## Knowledge Gaps
- **117 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+112 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 529 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalSettings`, `ProposalEnrollment`, `LessonWorkspace`, `UnassignedExchange`, `DesktopSettings`, `.request`, `DesktopEnrollment`, `LessonReceipt`, `Foundation`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _117 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.11742424242424243 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `LessonPanelActions`, `LessonPanelSurface`, `ProposalSettings`, `LessonPanelController`, `ProposalEnrollment`, `LessonMeasurement`, `.display`, `UnassignedExchange`, `UnassignedPage`, `LessonPanelLayout`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `bind.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11162314388120839 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `Folder`, `ProposalEnrollment`, `.request`, `LessonReceipt`, `.init`, `Surface`, `Bridge`, `UnassignedPage`, `.installation`, `LessonPanelInput`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._