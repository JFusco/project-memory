# Graph Report - project-memory  (2026-12-23)

## Corpus Check
- 276 files · ~87,955 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 1812 nodes · 5343 edges · 97 communities (75 shown, 22 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 235 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dd793024`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- call.ts
- ProposalSettings
- LessonChannel
- Store
- Folder
- publish-refresh.cjs
- access.ts
- saveRequest
- ref_node_child_process
- Panel
- validate_pr_body.cjs
- build-review.sh
- identity
- proposal-registry.ts
- validate_wiki_pr_body.cjs
- add-client.js
- mcp/serve.ts
- identity.ts
- Dashboard
- inbox/provenance.ts
- pages.js
- navigation.js
- demo.mjs
- transitions.js
- AppKit
- LocalWebView
- Dashboard
- validate.ts
- pip.js
- ProposalClient
- clients.js
- ProposalProcess
- build-dashboard.sh
- check-grok.mjs
- activity.js
- ask/review.ts
- client-details.js
- cli.ts
- SignedInstallation
- desktopPilot
- install-dashboard.sh
- .directory
- validTurn
- filters.js
- desktop-resume.ts
- save-request.ts
- summaries.ts
- matches.ts
- .exchange
- ref_node_fs
- Foundation
- proposal-command.ts
- Bridge
- ProposalSeal
- lessons.js
- LessonPanelText
- LessonWorkspace
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelButton
- access
- LessonPanelController
- LessonPanelSurface
- observe.ts
- .permitted
- dashboard.ts
- proposal-protocol.ts
- LessonPanelColors
- inbox.js
- recall.ts
- attempt.ts
- draft.ts
- Equatable
- digest
- .permits
- scope.ts
- open
- measure.ts
- hook.ts
- proposal-writers.ts
- LessonMeasurement
- Surface
- measurement.ts
- CodexDesktopInstallation
- Selection.swift
- ProposalEnrollment
- monitor.ts
- compile-styles.mjs
- Kind
- visit

## God Nodes (most connected - your core abstractions)
1. `identity()` - 78 edges
2. `Store` - 68 edges
3. `digest()` - 59 edges
4. `access()` - 47 edges
5. `learningEpoch()` - 41 edges
6. `policy()` - 40 edges
7. `fields()` - 35 edges
8. `Identity` - 33 edges
9. `LessonPanelController` - 30 edges
10. `LessonPanelText` - 30 edges

## Surprising Connections (you probably didn't know these)
- `.values` --references--> `LessonPanelText`  [INFERRED]
  scripts/mac/dashboard/Native/LessonPanel.swift → scripts/mac/dashboard/Native/LessonPanelText.swift
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `transaction()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js

## Import Cycles
- None detected.

## Communities (97 total, 22 thin omitted)

### Community 0 - "call.ts"
Cohesion: 0.44
Nodes (10): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, source(), observation(), receipt() (+2 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.12
Nodes (8): ProposalSettings, .live, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 3 - "Store"
Cohesion: 0.21
Nodes (28): baselineContext(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+20 more)

### Community 4 - "Folder"
Cohesion: 0.20
Nodes (5): Folder, .current, Selection, .enrollment, .labels

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (35): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+27 more)

### Community 6 - "access.ts"
Cohesion: 0.15
Nodes (27): fingerprint(), lessonSelection(), configure(), disable(), clearGrants(), key(), permission(), permissionSummary() (+19 more)

### Community 7 - "saveRequest"
Cohesion: 0.33
Nodes (8): address(), reply(), saveRequest(), abort(), close(), consume(), prepare(), request()

### Community 8 - "ref_node_child_process"
Cohesion: 0.16
Nodes (11): all, changes, sha, foregroundMode(), blockedModes, Host, launcher(), terminal() (+3 more)

### Community 9 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "identity"
Cohesion: 0.15
Nodes (26): registration(), Launch, Peer, Verify, Peer, Submission, terminal(), approved() (+18 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.17
Nodes (32): connectWriter(), select(), contention(), checkoutIdentity(), approve(), changeEnrollment(), manageWriters(), publish() (+24 more)

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "mcp/serve.ts"
Cohesion: 0.17
Nodes (13): desktopSignal(), signal, observationSchema, signalSchema, learningInstructions, learningTools, lessonMessage(), chatTools (+5 more)

### Community 17 - "identity.ts"
Cohesion: 0.22
Nodes (19): approve(), clear(), ownerGone(), evidence(), note(), section(), sections, readBaseline() (+11 more)

### Community 19 - "inbox/provenance.ts"
Cohesion: 0.12
Nodes (35): lessonDraft(), LessonDraft, canonicalCard(), inboxCard(), pendingRows, savedId(), storedCard(), uuid (+27 more)

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.12
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.12
Nodes (4): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView

### Community 27 - "validate.ts"
Cohesion: 0.12
Nodes (17): DraftProposal, Field, guidanceSchema, narrative, Observation, Receipt, receiptSchema, Shape (+9 more)

### Community 28 - "pip.js"
Cohesion: 0.40
Nodes (4): fitPip(), opts, pal, place()

### Community 29 - "ProposalClient"
Cohesion: 0.22
Nodes (3): ProposalAncestry, ProposalClient, .checkout

### Community 30 - "clients.js"
Cohesion: 0.50
Nodes (3): clientName(), clients, connections()

### Community 34 - "check-grok.mjs"
Cohesion: 0.12
Nodes (19): environment(), sample(), check(), supported(), check(), checkCodex(), settings(), check() (+11 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "ask/review.ts"
Cohesion: 0.21
Nodes (15): ask(), Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved(), reviewSave() (+7 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "cli.ts"
Cohesion: 0.15
Nodes (17): args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminalBaseline(), clients (+9 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.22
Nodes (5): Resource, executable, file, SignedInstallation, Stamp

### Community 40 - "desktopPilot"
Cohesion: 0.80
Nodes (5): desktopPilot(), advance(), finish(), hostTurn(), request()

### Community 42 - ".directory"
Cohesion: 0.15
Nodes (3): Receipt, verifiedHash(), DashboardExchange

### Community 44 - "validTurn"
Cohesion: 0.17
Nodes (21): correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout(), dynamicTools() (+13 more)

### Community 46 - "desktop-resume.ts"
Cohesion: 0.13
Nodes (15): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), examples (+7 more)

### Community 47 - "save-request.ts"
Cohesion: 0.16
Nodes (14): Panel, destination, flat, grouped, note, properties, replacement, saveProposal() (+6 more)

### Community 48 - "summaries.ts"
Cohesion: 0.17
Nodes (19): lessonChanges(), time(), checkoutName(), lessonCheckouts(), recordProof(), retainedReports, retainedWhere, lessonSummaries() (+11 more)

### Community 49 - "matches.ts"
Cohesion: 0.18
Nodes (15): Signal, origin(), bucket(), counters(), Grade, Sequence, series, tally() (+7 more)

### Community 50 - ".exchange"
Cohesion: 0.14
Nodes (3): LessonReceipt, .waiting, LessonReview

### Community 51 - "ref_node_fs"
Cohesion: 0.19
Nodes (14): skill, isolatedHome(), defaultHome(), owned(), storage(), verify(), checkSidecars(), stat() (+6 more)

### Community 52 - "Foundation"
Cohesion: 0.12
Nodes (9): CryptoKit, Darwin, Foundation, ProposalExchange, InstallationError, recoveryRequired, refused, InstallDashboard (+1 more)

### Community 53 - "proposal-command.ts"
Cohesion: 0.17
Nodes (17): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), authorizedLessonHost() (+9 more)

### Community 54 - "Bridge"
Cohesion: 0.05
Nodes (12): Activity, Bridge, .enrollmentSelection, .mayEnroll, LessonOffer, .value, Lessons, Reader (+4 more)

### Community 55 - "ProposalSeal"
Cohesion: 0.29
Nodes (3): hex(), ProposalImage, ProposalSeal

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.10
Nodes (5): LessonPanelField, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 60 - "LessonPanelPicker"
Cohesion: 0.16
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.12
Nodes (15): Correction, check, distinct, fix, .index, .message, problem, substantive (+7 more)

### Community 66 - "LessonPanelButton"
Cohesion: 0.12
Nodes (5): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds, LessonPanelPath

### Community 67 - "access"
Cohesion: 0.08
Nodes (61): stamp(), Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect() (+53 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.09
Nodes (6): LessonPanelController, .editors, .remaining, .values, LessonPanelActions, LessonPanelLayout

### Community 69 - "LessonPanelSurface"
Cohesion: 0.11
Nodes (6): LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 70 - "observe.ts"
Cohesion: 0.17
Nodes (17): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+9 more)

### Community 72 - "dashboard.ts"
Cohesion: 0.15
Nodes (25): viewBaseline(), review(), reasons, slug(), clientActivity(), display(), projectRecords(), eligible (+17 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.12
Nodes (27): decode(), Fields, only(), proposalFrames(), record(), requestId(), badRequest, capabilities() (+19 more)

### Community 74 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 75 - "inbox.js"
Cohesion: 0.18
Nodes (9): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessons(), problemPreview(), lessonOutcomes, lessonRead() (+1 more)

### Community 76 - "recall.ts"
Cohesion: 0.38
Nodes (10): compare(), localHints(), recall(), retained(), Selection, readShare(), guidance(), signal() (+2 more)

### Community 77 - "attempt.ts"
Cohesion: 0.15
Nodes (9): consultation(), Link, Guidance, Notice, Probe, Sample, Selection, used (+1 more)

### Community 78 - "draft.ts"
Cohesion: 0.15
Nodes (19): draftSchema, DraftScope, formats, plain(), prose, reviewDraft(), scoped(), canonicalText() (+11 more)

### Community 79 - "Equatable"
Cohesion: 0.32
Nodes (3): Installed, LessonLocation, FileIdentity

### Community 80 - "digest"
Cohesion: 0.20
Nodes (18): lessonInspection(), inspect(), projectPage(), bind(), measurementBinding(), pendingPage(), reviewTargets(), digest() (+10 more)

### Community 82 - "scope.ts"
Cohesion: 0.33
Nodes (15): inboxFull(), dismissProposal(), pendingGroups(), previewInbox(), attested(), currentCheckout(), decisionTime(), ProposalHost (+7 more)

### Community 83 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 84 - "measure.ts"
Cohesion: 0.22
Nodes (15): testDescriptor(), inventoryGit(), checkHead(), packages(), paths(), read(), remaining(), text() (+7 more)

### Community 85 - "hook.ts"
Cohesion: 0.18
Nodes (10): automated(), claude, codex, cursor, desktop, grok, hook(), normalize() (+2 more)

### Community 86 - "proposal-writers.ts"
Cohesion: 0.27
Nodes (15): proposalSubmission(), assertion(), checkoutRevision(), ProposalRecipient, recipientKey(), validRecipient(), localProvider(), Consent (+7 more)

### Community 87 - "LessonMeasurement"
Cohesion: 0.17
Nodes (10): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+2 more)

### Community 88 - "Surface"
Cohesion: 0.26
Nodes (4): CursorInstallation, Surface, editor, grokBuild

### Community 89 - "measurement.ts"
Cohesion: 0.27
Nodes (9): panelChoice(), PanelItem, failures, reviewOnMac(), Correction, LessonChoice, Installation, Measurement (+1 more)

### Community 91 - "Selection.swift"
Cohesion: 0.29
Nodes (5): Refusal, invalid, Problem, invalid, missing

### Community 93 - "monitor.ts"
Cohesion: 0.33
Nodes (6): Approval, Baseline, monitorScope(), Sample, sampleLessons(), State

### Community 95 - "Kind"
Cohesion: 0.50
Nodes (4): Kind, directory, executable, file

## Knowledge Gaps
- **61 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+56 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 407 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Foundation` connect `Foundation` to `.directory`, `.exchange`, `Bridge`, `ProposalSeal`, `CodexDesktopInstallation`, `Selection.swift`, `ProposalClient`, `ProposalProcess`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _61 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.11932773109243698 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelController`, `LessonPanelSurface`, `Foundation`, `LessonMeasurement`, `LessonWorkspace`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06787330316742081 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelController` connect `LessonPanelController` to `AppKit`, `LocalWebView`, `LessonWorkspace`, `LessonPanelInput`, `LessonPanelText`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1475609756097561 - nodes in this community are weakly interconnected._