# Graph Report - project-memory  (2026-12-25)

## Corpus Check
- 339 files · ~117,458 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2363 nodes · 7263 edges · 120 communities (93 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 371 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a532c10a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- summaries.ts
- ProposalSettings
- LessonChannel
- bind.ts
- Folder
- refresh.cjs
- access.ts
- grants.ts
- record
- digest
- validate_pr_body.cjs
- build-review.sh
- access
- proposal-registry.ts
- UnassignedView
- add-client.js
- .request
- fields
- Dashboard
- lessons/recall.ts
- pages.js
- navigation.js
- validate.ts
- transitions.js
- AppKit
- Store
- Dashboard
- agents/connection.ts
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
- LessonLocation
- filter.ts
- filters.js
- .place
- DesktopSettings
- LessonMeasurement
- desktop-resume.ts
- save-request.ts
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
- matches.ts
- ref_node_fs
- proposal-protocol.ts
- LessonWorkspace
- inbox.js
- UnassignedExchange
- LessonReceipt
- draft.ts
- DesktopEnrollment
- hook.ts
- .permits
- LocalWebView
- dashboard.ts
- Surface
- cli.ts
- read
- render
- ref_node_child_process
- .installation
- NSObject
- eligible.ts
- publish-refresh.cjs
- changed.mjs
- LessonPanelLayout
- validate_wiki_pr_body.cjs
- components.js
- integer
- LessonPanelButton
- call.ts
- validTurn
- ProposalEnrollment
- check-codex.mjs
- Reader
- flag
- demo.mjs
- segments.js
- .validItem
- UnassignedPage
- reply.ts
- State
- detail-html.cjs
- Panel
- connection-status.ts
- Action
- Capacity
- DesktopEnrollment.Action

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

## Communities (120 total, 27 thin omitted)

### Community 0 - "summaries.ts"
Cohesion: 0.27
Nodes (10): checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, lessonSummaries(), prose(), timestamp(), digest() (+2 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.12
Nodes (7): ProposalSettings, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.16
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "bind.ts"
Cohesion: 0.28
Nodes (16): checkpoint(), details(), current(), resume(), resumeFor(), save(), saveFor(), Source (+8 more)

### Community 4 - "Folder"
Cohesion: 0.05
Nodes (16): GrokPrompt, LessonPeer, Mode, confirmation, desktop, proposals, recall, ProposalExchange (+8 more)

### Community 5 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 6 - "access.ts"
Cohesion: 0.30
Nodes (13): correct(), claim(), disable(), forget(), preview(), Scope, Policy, policy() (+5 more)

### Community 7 - "grants.ts"
Cohesion: 0.16
Nodes (23): stageDraft(), clearGrants(), key(), permission(), permissionSummary(), Recipient, setPermission(), automaticRecipient() (+15 more)

### Community 8 - "record"
Cohesion: 0.18
Nodes (19): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+11 more)

### Community 9 - "digest"
Cohesion: 0.11
Nodes (43): lessonInspection(), inspect(), projectPage(), panelChoice(), lessonSelection(), failures, reviewOnMac(), decideLesson() (+35 more)

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "access"
Cohesion: 0.23
Nodes (20): owner(), retire(), localReview(), available(), close(), current(), select(), canCreate() (+12 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.17
Nodes (33): proposalSender(), confirmedWriters(), current(), verify(), Scope, approve(), changeEnrollment(), manageWriters() (+25 more)

### Community 14 - "UnassignedView"
Cohesion: 0.09
Nodes (12): UnassignedReview, .editing, DraftRows, .isFlipped, Focus, back, next, previous (+4 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 17 - "fields"
Cohesion: 0.30
Nodes (15): approve(), evidence(), note(), section(), sections, readBaseline(), viewBaseline(), pending() (+7 more)

### Community 19 - "lessons/recall.ts"
Cohesion: 0.35
Nodes (11): compare(), localHints(), recall(), retained(), Selection, readShare(), guidance(), signal() (+3 more)

### Community 20 - "pages.js"
Cohesion: 0.27
Nodes (14): connectionActions(), distinctFolder(), escapeText(), heading(), issue(), link(), missing(), panel() (+6 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "validate.ts"
Cohesion: 0.10
Nodes (22): engine, names, parts, require, source, compile(), compiler(), DraftProposal (+14 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.16
Nodes (3): AppKit, Launch, WebKit

### Community 25 - "Store"
Cohesion: 0.12
Nodes (25): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+17 more)

### Community 27 - "agents/connection.ts"
Cohesion: 0.11
Nodes (29): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+21 more)

### Community 28 - "desktop-enrollment.ts"
Cohesion: 0.17
Nodes (34): connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate(), snapshot() (+26 more)

### Community 29 - "desktop-queue.ts"
Cohesion: 0.26
Nodes (17): checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity(), localPair(), Options (+9 more)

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
Cohesion: 0.17
Nodes (22): ask(), draftPanels(), Panel, Show, replacement(), savedTime(), taskMenu(), transfer() (+14 more)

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

### Community 44 - "filter.ts"
Cohesion: 0.29
Nodes (11): clean(), exact(), hasCredentialAssignment(), slug(), Entry, history(), display(), projectRecords() (+3 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.15
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 49 - "desktop-resume.ts"
Cohesion: 0.08
Nodes (24): handle, load(), loads, _meta, missing, request(), resolve(), draft (+16 more)

### Community 50 - "save-request.ts"
Cohesion: 0.12
Nodes (21): address(), destination, flat, grouped, note, properties, replacement, saveProposal() (+13 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.12
Nodes (23): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), PanelItem (+15 more)

### Community 54 - "Bridge"
Cohesion: 0.15
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 55 - "attempt.ts"
Cohesion: 0.13
Nodes (18): Guidance, attempt(), close(), finish(), method(), Notice, Probe, Sample (+10 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.07
Nodes (7): LessonPanelPath, LessonPanelField, .grouped, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "desktop-review.ts"
Cohesion: 0.17
Nodes (26): desktopOffer(), matchingPins(), reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar() (+18 more)

### Community 59 - ".fields"
Cohesion: 0.15
Nodes (4): GrokConfirmation, GrokPreview, .values, .live

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.07
Nodes (23): .hasChanges, Correction, check, distinct, fix, .index, .message, problem (+15 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (7): LessonPanelLayout, LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 67 - "local-review.ts"
Cohesion: 0.21
Nodes (21): stamp(), title(), autosave(), Binding, catalog(), choices(), choose(), assign() (+13 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.10
Nodes (4): LessonPanelController, .editors, .remaining, LessonPanelActions

### Community 69 - "GrokCandidate"
Cohesion: 0.21
Nodes (4): GrokCandidate, .build, .checkout, RuntimeFolder

### Community 70 - "learningEpoch"
Cohesion: 0.15
Nodes (34): fresh(), lessonChanges(), time(), inboxFull(), dismissProposal(), previewInbox(), attested(), currentCheckout() (+26 more)

### Community 71 - "matches.ts"
Cohesion: 0.27
Nodes (9): Signal, origin(), expected(), Earlier, matches(), Rule, ruleIdentity(), Target (+1 more)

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
Cohesion: 0.28
Nodes (3): .selection, .choice, UnassignedExchange

### Community 77 - "LessonReceipt"
Cohesion: 0.19
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 78 - "draft.ts"
Cohesion: 0.09
Nodes (38): decision(), Display, Host, Offer, Selection, Correction, DraftScope, formats (+30 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.22
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "hook.ts"
Cohesion: 0.14
Nodes (13): claude, reminderOption(), codex, args, autoSettings(), configuration(), file, settings() (+5 more)

### Community 82 - "LocalWebView"
Cohesion: 0.20
Nodes (4): LocalWebView, .acceptsFirstResponder, .canBecomeKeyView, .canFocus

### Community 83 - "dashboard.ts"
Cohesion: 0.14
Nodes (20): isolatedHome(), defaultHome(), verify(), clientActivity(), Snapshot, dashboard(), errors, failure() (+12 more)

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.15
Nodes (19): isReview(), terminalBaseline(), hook(), manual(), isProposal(), clear(), ownerGone(), baselineContext() (+11 more)

### Community 86 - "read"
Cohesion: 0.16
Nodes (27): confirmGrok(), proposalSession(), assertion(), execute(), confirmSubmission(), snapshot(), SubmissionPreview, connectConfirmedWriter() (+19 more)

### Community 89 - "ref_node_child_process"
Cohesion: 0.20
Nodes (8): foregroundMode(), blockedModes, Host, launcher(), terminal(), codexHost(), excludedModes(), interactive()

### Community 90 - ".installation"
Cohesion: 0.14
Nodes (4): CodexDesktopInstallation, .buildLabel, DesktopDraftClient, Installation

### Community 92 - "eligible.ts"
Cohesion: 0.23
Nodes (15): reader(), recordProof(), Card, eligible(), Project, Proposal, withSource(), approveShare() (+7 more)

### Community 93 - "publish-refresh.cjs"
Cohesion: 0.22
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 94 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

### Community 96 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 97 - "components.js"
Cohesion: 0.18
Nodes (10): group(), ico(), icon(), metric(), paths, pill(), row(), screens (+2 more)

### Community 98 - "integer"
Cohesion: 0.30
Nodes (3): Activity, integer(), row

### Community 99 - "LessonPanelButton"
Cohesion: 0.16
Nodes (7): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .disabledInk, .focusRingMaskBounds, .isEnabled, .palette

### Community 100 - "call.ts"
Cohesion: 0.50
Nodes (9): lessonCall(), run(), attemptKey(), recordCandidate(), source(), observation(), receipt(), retained() (+1 more)

### Community 101 - "validTurn"
Cohesion: 0.09
Nodes (38): dynamicTools(), names, refusal(), registration(), validTurn(), empty, progressTools, receipt (+30 more)

### Community 102 - "ProposalEnrollment"
Cohesion: 0.17
Nodes (5): ProposalEnrollment, Selection, .draftDestination, .reviewDestination, UnassignedDestination

### Community 103 - "check-codex.mjs"
Cohesion: 0.33
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 106 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 109 - "UnassignedPage"
Cohesion: 0.26
Nodes (3): Item, UnassignedPage, .caution

### Community 112 - "reply.ts"
Cohesion: 0.39
Nodes (8): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present()

### Community 113 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 114 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 115 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 116 - "connection-status.ts"
Cohesion: 0.40
Nodes (5): authority(), connectionStatus(), Evidence, Grant, Observation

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
  These have ≤1 connection - possible missing edges. (Counts symbols only; 549 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelSurface`, `LessonPanelController`, `ProposalEnrollment`, `LessonWorkspace`, `UnassignedExchange`, `.place`, `LessonMeasurement`, `.init`, `.fields`, `LessonPanelLayout`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _119 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.11942959001782531 - nodes in this community are weakly interconnected._
- **Why does `Folder` connect `Folder` to `ProposalSettings`, `ProposalEnrollment`, `.init`, `Bridge`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.054414414414414414 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `integer`, `Folder`, `ProposalEnrollment`, `flag`, `.validItem`, `LessonReceipt`, `UnassignedPage`, `DesktopEnrollment`, `.request`, `.init`, `Surface`, `.installation`, `LessonPanelInput`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `digest` be split into smaller, more focused modules?**
  _Cohesion score 0.11313131313131314 - nodes in this community are weakly interconnected._