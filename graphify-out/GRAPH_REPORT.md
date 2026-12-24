# Graph Report - project-memory  (2026-12-24)

## Corpus Check
- 317 files · ~107,730 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2176 nodes · 6700 edges · 98 communities (81 shown, 17 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 327 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ce2eda49`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- agents/connection.ts
- ProposalSettings
- LessonChannel
- identity.ts
- Folder
- publish-refresh.cjs
- access.ts
- save-request.ts
- ref_node_child_process
- Panel
- validate_pr_body.cjs
- build-review.sh
- inbox/recall.ts
- proposal-registry.ts
- UnassignedView
- add-client.js
- mcp/serve.ts
- clean
- Dashboard
- Store
- pages.js
- navigation.js
- desktop-enrollment.ts
- transitions.js
- AppKit
- LocalWebView
- Dashboard
- lessons/recall.ts
- pip.js
- ref_node_fs
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- Identity
- client-details.js
- ProposalEnrollment
- SignedInstallation
- desktop-queue.ts
- install-dashboard.sh
- .directory
- pilot.ts
- filters.js
- desktop-resume.ts
- DesktopSettings
- eligible.ts
- totals.ts
- LessonWorkspace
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
- ProposalInstallation
- LessonPanelButton
- conversation.ts
- LessonPanelController
- LessonPanelSurface
- grants.ts
- validate.ts
- desktop-review.ts
- proposal-protocol.ts
- LessonPanelColors
- inbox.js
- LessonReceipt
- hook.ts
- draft.ts
- DesktopEnrollment
- digest
- .permits
- learningEpoch
- open
- Surface
- cli.ts
- dashboard.ts
- LessonMeasurement
- call.ts
- UnassignedPage
- CodexDesktopInstallation
- DesktopEnrollment.Action
- .exchange
- LessonLocation
- retire
- summaries.ts
- monitor.ts
- ClientChoice

## God Nodes (most connected - your core abstractions)
1. `identity()` - 78 edges
2. `digest()` - 72 edges
3. `Store` - 72 edges
4. `learningEpoch()` - 51 edges
5. `access()` - 47 edges
6. `policy()` - 42 edges
7. `LessonPanelInput` - 41 edges
8. `fields()` - 39 edges
9. `read()` - 35 edges
10. `ProposalSettings` - 34 edges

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

## Communities (98 total, 17 thin omitted)

### Community 0 - "agents/connection.ts"
Cohesion: 0.17
Nodes (22): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+14 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.17
Nodes (5): ProposalSettings, .live, .report, .agents, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.16
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "identity.ts"
Cohesion: 0.21
Nodes (27): checkpoint(), details(), correct(), claim(), current(), resume(), save(), saveFor() (+19 more)

### Community 4 - "Folder"
Cohesion: 0.11
Nodes (13): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+5 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.05
Nodes (40): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+32 more)

### Community 6 - "access.ts"
Cohesion: 0.16
Nodes (21): lessonChanges(), time(), lessonCheckouts(), setLearning(), cutoff(), expire(), expireInbox(), catalog() (+13 more)

### Community 7 - "save-request.ts"
Cohesion: 0.12
Nodes (23): examples, Pick, address(), Frame, inputSchema, resumeRequest(), fresh(), request() (+15 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.09
Nodes (15): all, changes, sha, cli, cwd, env, home, render (+7 more)

### Community 9 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "inbox/recall.ts"
Cohesion: 0.13
Nodes (29): proposalSession(), assertion(), execute(), Decision, saveUnassigned(), verify(), connectWriter(), bind() (+21 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.16
Nodes (31): proposalSender(), checkoutIdentity(), Scope, approve(), changeEnrollment(), manageWriters(), publish(), interruptedRemoval() (+23 more)

### Community 14 - "UnassignedView"
Cohesion: 0.09
Nodes (11): UnassignedReview, DraftRows, .isFlipped, Focus, back, next, previous, refresh (+3 more)

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "mcp/serve.ts"
Cohesion: 0.18
Nodes (12): desktopSignal(), signal, observationSchema, signalSchema, learningInstructions, lessonMessage(), chatTools, discoveryTools (+4 more)

### Community 17 - "clean"
Cohesion: 0.24
Nodes (18): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, readBaseline() (+10 more)

### Community 19 - "Store"
Cohesion: 0.12
Nodes (42): DraftScope, lessonDraft(), canonicalCard(), inboxCard(), pendingRows, savedId(), storedCard(), uuid (+34 more)

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "desktop-enrollment.ts"
Cohesion: 0.17
Nodes (34): connectDesktop(), pin(), capacity(), desktopPage(), OfferedDraft, projection(), revalidate(), snapshot() (+26 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.11
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.12
Nodes (4): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView

### Community 27 - "lessons/recall.ts"
Cohesion: 0.14
Nodes (22): compare(), Guidance, Signal, Notice, Probe, Sample, Selection, used (+14 more)

### Community 28 - "pip.js"
Cohesion: 0.40
Nodes (4): fitPip(), opts, pal, place()

### Community 29 - "ref_node_fs"
Cohesion: 0.13
Nodes (11): verify(), visit(), skill, input, web, isolatedHome(), defaultHome(), verify() (+3 more)

### Community 30 - "clients.js"
Cohesion: 0.50
Nodes (3): clientName(), clients, connections()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "check-grok.mjs"
Cohesion: 0.13
Nodes (19): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), check() (+11 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "Identity"
Cohesion: 0.21
Nodes (20): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved() (+12 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 39 - "SignedInstallation"
Cohesion: 0.16
Nodes (9): Kind, directory, executable, file, Resource, executable, file, SignedInstallation (+1 more)

### Community 40 - "desktop-queue.ts"
Cohesion: 0.16
Nodes (33): owned(), storage(), checkDurability(), queueDurability(), checkDesktop(), initializeDesktop(), tables, identity() (+25 more)

### Community 42 - ".directory"
Cohesion: 0.15
Nodes (4): Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "pilot.ts"
Cohesion: 0.11
Nodes (31): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+23 more)

### Community 46 - "desktop-resume.ts"
Cohesion: 0.16
Nodes (13): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), resumeDemo() (+5 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.13
Nodes (5): DesktopSettings, .active, .visible, .entry, DesktopSettingsView

### Community 48 - "eligible.ts"
Cohesion: 0.23
Nodes (16): recordProof(), Card, eligible(), Project, Proposal, withSource(), readShare(), approveShare() (+8 more)

### Community 49 - "totals.ts"
Cohesion: 0.17
Nodes (13): Link, attempt(), close(), finish(), method(), bucket(), counters(), forProject() (+5 more)

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.13
Nodes (22): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost() (+14 more)

### Community 54 - "Bridge"
Cohesion: 0.06
Nodes (11): Activity, Bridge, .enrollmentSelection, .mayEnroll, Lessons, Reader, .stopped, flag() (+3 more)

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.10
Nodes (6): .values, LessonPanelField, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 58 - "observe.ts"
Cohesion: 0.16
Nodes (18): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+10 more)

### Community 59 - ".relay"
Cohesion: 0.10
Nodes (7): LessonPeer, Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.08
Nodes (22): Correction, check, distinct, fix, .index, .message, problem, substantive (+14 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelButton"
Cohesion: 0.12
Nodes (5): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds, LessonPanelPath

### Community 67 - "conversation.ts"
Cohesion: 0.14
Nodes (24): stamp(), destination, flat, grouped, note, properties, replacement, saveProposal() (+16 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.09
Nodes (5): LessonPanelController, .editors, .remaining, LessonPanelActions, LessonPanelLayout

### Community 69 - "LessonPanelSurface"
Cohesion: 0.08
Nodes (6): LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 70 - "grants.ts"
Cohesion: 0.20
Nodes (17): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+9 more)

### Community 71 - "validate.ts"
Cohesion: 0.12
Nodes (17): DraftProposal, Field, guidanceSchema, narrative, Observation, Receipt, receiptSchema, Shape (+9 more)

### Community 72 - "desktop-review.ts"
Cohesion: 0.33
Nodes (14): reviewDestination(), desktopDecision(), DesktopPanel, desktopPathDisplay(), desktopRequest(), escapeScalar(), desktopSavePair(), inspectDesktop() (+6 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.08
Nodes (48): testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining() (+40 more)

### Community 74 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 75 - "inbox.js"
Cohesion: 0.18
Nodes (9): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessons(), problemPreview(), lessonOutcomes, lessonRead() (+1 more)

### Community 76 - "LessonReceipt"
Cohesion: 0.20
Nodes (8): DesktopInterruption, dismiss, .message, save, LessonReceipt, .desktopSaveInterrupted, .nativeBusy, .waiting

### Community 77 - "hook.ts"
Cohesion: 0.18
Nodes (9): claude, codex, cursor, desktop, grok, clients, normalize(), baselineContext() (+1 more)

### Community 78 - "draft.ts"
Cohesion: 0.14
Nodes (21): draftSchema, Correction, formats, plain(), prose, reviewDraft(), scoped(), canonicalText() (+13 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.09
Nodes (26): Action, enable, requalify, reset, revoke, Capacity, available, combined (+18 more)

### Community 80 - "digest"
Cohesion: 0.12
Nodes (33): approved(), lessonInspection(), inspect(), projectPage(), panelChoice(), PanelItem, fingerprint(), lessonDestination() (+25 more)

### Community 82 - "learningEpoch"
Cohesion: 0.18
Nodes (25): LessonDraft, inboxFull(), previewInbox(), attested(), currentCheckout(), decisionTime(), ProposalHost, selected() (+17 more)

### Community 83 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 84 - "Surface"
Cohesion: 0.24
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 85 - "cli.ts"
Cohesion: 0.14
Nodes (26): args, autoSettings(), baselineConfig(), configuration(), file, settings(), launcher(), terminal() (+18 more)

### Community 86 - "dashboard.ts"
Cohesion: 0.14
Nodes (29): reasons, checkoutName(), fields(), slug(), localDay(), clientActivity(), display(), projectRecords() (+21 more)

### Community 87 - "LessonMeasurement"
Cohesion: 0.13
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 88 - "call.ts"
Cohesion: 0.40
Nodes (11): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, source(), observation(), receipt() (+3 more)

### Community 89 - "UnassignedPage"
Cohesion: 0.26
Nodes (3): Item, UnassignedPage, .caution

### Community 91 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

### Community 92 - ".exchange"
Cohesion: 0.19
Nodes (5): .selection, .choice, Selection, .draftDestination, UnassignedExchange

### Community 93 - "LessonLocation"
Cohesion: 0.35
Nodes (3): Installed, LessonLocation, FileIdentity

### Community 94 - "retire"
Cohesion: 0.47
Nodes (10): owner(), retire(), available(), close(), current(), select(), canCreate(), finish() (+2 more)

### Community 95 - "summaries.ts"
Cohesion: 0.48
Nodes (5): retainedReports, retainedWhere, lessonSummaries(), prose(), timestamp()

### Community 96 - "monitor.ts"
Cohesion: 0.33
Nodes (6): Approval, Baseline, monitorScope(), Sample, sampleLessons(), State

### Community 97 - "ClientChoice"
Cohesion: 0.33
Nodes (3): ClientChoice, .acceptsFirstResponder, .canBecomeKeyView

## Knowledge Gaps
- **112 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+107 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 499 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelController`, `LessonPanelSurface`, `ProposalEnrollment`, `LessonWorkspace`, `LessonMeasurement`, `AppKit`, `.exchange`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _112 weakly-connected nodes found - possible missing edges._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._
- **Why does `Foundation` connect `Foundation` to `Folder`, `ProposalEnrollment`, `LessonReceipt`, `LessonWorkspace`, `.init`, `Surface`, `Bridge`, `UnassignedPage`, `CodexDesktopInstallation`, `LessonPanelInput`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.054098360655737705 - nodes in this community are weakly interconnected._
- **Why does `LessonChannel` connect `LessonChannel` to `ProposalInstallation`, `ProposalSettings`, `ProposalEnrollment`, `LessonReceipt`, `UnassignedView`, `DesktopSettings`, `DesktopEnrollment`, `LessonWorkspace`, `Foundation`, `.exchange`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `save-request.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11724137931034483 - nodes in this community are weakly interconnected._