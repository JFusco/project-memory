# Graph Report - project-memory  (2026-12-23)

## Corpus Check
- 287 files · ~92,237 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 1868 nodes · 5654 edges · 98 communities (75 shown, 23 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 248 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0d04cc92`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- agents/connection.ts
- ProposalSettings
- LessonChannel
- Store
- Folder
- publish-refresh.cjs
- access.ts
- save-request.ts
- ref_node_child_process
- Panel
- validate_pr_body.cjs
- build-review.sh
- inbox/provenance.ts
- proposal-registry.ts
- validate_wiki_pr_body.cjs
- add-client.js
- codex/terminal.ts
- identity
- Dashboard
- inbox/save.ts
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
- connection-sample.mjs
- activity.js
- ask/review.ts
- client-details.js
- cli.ts
- SignedInstallation
- integer
- install-dashboard.sh
- .directory
- correlation.ts
- filters.js
- desktop-resume.ts
- save-proposal.ts
- learningEpoch
- conversation
- .exchange
- .init
- Foundation
- lesson-worker.ts
- Bridge
- check-codex.mjs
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
- filter.ts
- proposal-protocol.ts
- LessonPanelColors
- inbox.js
- Reader
- pilot.ts
- unassigned-review.ts
- Equatable
- digest
- .permits
- scope.ts
- open
- measure.ts
- hook.ts
- proposal-writers.ts
- LessonMeasurement
- flag
- .validItem
- inventoryGit
- check-grok.mjs
- ProposalEnrollment
- configuration.ts
- saved.ts
- serveSuggestions
- lessonCommand
- changed.mjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 78 edges
2. `Store` - 72 edges
3. `digest()` - 61 edges
4. `learningEpoch()` - 48 edges
5. `access()` - 47 edges
6. `policy()` - 42 edges
7. `fields()` - 35 edges
8. `Identity` - 33 edges
9. `LessonPanelController` - 31 edges
10. `LessonPanelText` - 30 edges

## Surprising Connections (you probably didn't know these)
- `verify()` --indirect_call--> `group()`  [INFERRED]
  server/projects/confirmed-writers.ts → scripts/mac/dashboard/Web/components.js
- `.values` --references--> `LessonPanelText`  [INFERRED]
  scripts/mac/dashboard/Native/LessonPanel.swift → scripts/mac/dashboard/Native/LessonPanelText.swift
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `context()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs
- `transaction()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (98 total, 23 thin omitted)

### Community 0 - "agents/connection.ts"
Cohesion: 0.16
Nodes (21): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+13 more)

### Community 1 - "ProposalSettings"
Cohesion: 0.11
Nodes (8): ProposalSettings, .live, .report, .agents, ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 3 - "Store"
Cohesion: 0.20
Nodes (29): checkpoint(), details(), correct(), claim(), current(), resume(), save(), saveFor() (+21 more)

### Community 4 - "Folder"
Cohesion: 0.11
Nodes (13): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+5 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (35): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+27 more)

### Community 6 - "access.ts"
Cohesion: 0.18
Nodes (20): approved(), clearGrants(), key(), permission(), permissionSummary(), Recipient, recipients, enableTools() (+12 more)

### Community 7 - "save-request.ts"
Cohesion: 0.17
Nodes (21): record(), turnId(), validTurn(), address(), Frame, inputSchema, resumeRequest(), fresh() (+13 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.21
Nodes (6): foregroundMode(), blockedModes, Host, launcher(), codexHost(), excludedModes()

### Community 9 - "Panel"
Cohesion: 0.48
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "inbox/provenance.ts"
Cohesion: 0.21
Nodes (18): checksum(), Contributor, currentContributors(), decode(), encode(), recordProvenance(), savedProvenance(), Candidate (+10 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.05
Nodes (85): verify(), visit(), skill, input, web, approvalDirectory(), fingerprint(), lessonDestination() (+77 more)

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "codex/terminal.ts"
Cohesion: 0.14
Nodes (20): dynamicTools(), names, refusal(), registration(), Peer, Submission, terminal(), desktopSignal() (+12 more)

### Community 17 - "identity"
Cohesion: 0.26
Nodes (17): terminalBaseline(), approve(), baselineContext(), evidence(), note(), section(), sections, readBaseline() (+9 more)

### Community 19 - "inbox/save.ts"
Cohesion: 0.17
Nodes (24): Correction, savedId(), storedCard(), decideLesson(), LessonChoice, dismissGroup(), completeGroup(), consumeCopies() (+16 more)

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "demo.mjs"
Cohesion: 0.18
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.15
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.12
Nodes (4): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView

### Community 27 - "validate.ts"
Cohesion: 0.06
Nodes (62): lessonCall(), attemptKey(), recordCandidate(), skipped, compare(), DraftProposal, draftSchema, Field (+54 more)

### Community 28 - "pip.js"
Cohesion: 0.40
Nodes (4): fitPip(), opts, pal, place()

### Community 29 - "ProposalClient"
Cohesion: 0.20
Nodes (4): ProposalAncestry, ProposalClient, .checkout, ProposalExchange

### Community 30 - "clients.js"
Cohesion: 0.50
Nodes (3): clientName(), clients, connections()

### Community 34 - "connection-sample.mjs"
Cohesion: 0.27
Nodes (7): environment(), sample(), check(), supported(), offline(), restrictedServer(), sample()

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "ask/review.ts"
Cohesion: 0.16
Nodes (20): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), examples (+12 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "cli.ts"
Cohesion: 0.17
Nodes (17): baselineConfig(), terminal(), manual(), clear(), ownerGone(), trial(), workflows, [action, key, arg, native, mode, extra] (+9 more)

### Community 39 - "SignedInstallation"
Cohesion: 0.07
Nodes (14): CodexDesktopInstallation, CursorInstallation, Surface, editor, grokBuild, Kind, directory, executable (+6 more)

### Community 42 - ".directory"
Cohesion: 0.15
Nodes (4): Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "correlation.ts"
Cohesion: 0.29
Nodes (9): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+1 more)

### Community 46 - "desktop-resume.ts"
Cohesion: 0.16
Nodes (13): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), resumeDemo() (+5 more)

### Community 47 - "save-proposal.ts"
Cohesion: 0.22
Nodes (8): destination, flat, grouped, note, properties, replacement, saveTools, text

### Community 48 - "learningEpoch"
Cohesion: 0.14
Nodes (30): lessonChanges(), time(), checkoutName(), lessonCheckouts(), retainedReports, retainedWhere, Card, eligible() (+22 more)

### Community 49 - "conversation"
Cohesion: 0.32
Nodes (11): stamp(), attempt(), close(), finish(), method(), conversation(), call(), close() (+3 more)

### Community 50 - ".exchange"
Cohesion: 0.14
Nodes (3): LessonReceipt, .waiting, LessonReview

### Community 52 - "Foundation"
Cohesion: 0.22
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "lesson-worker.ts"
Cohesion: 0.18
Nodes (11): PanelItem, authorizedLessonHost(), accept(), live(), present(), { raw, cancelled, deadline, host }, execute(), cancel() (+3 more)

### Community 54 - "Bridge"
Cohesion: 0.16
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 55 - "check-codex.mjs"
Cohesion: 0.33
Nodes (7): check(), checkCodex(), settings(), discover(), receive(), send(), matches()

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.10
Nodes (5): LessonPanelField, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 60 - "LessonPanelPicker"
Cohesion: 0.21
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.11
Nodes (16): Correction, check, distinct, fix, .index, .message, problem, substantive (+8 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.20
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelButton"
Cohesion: 0.13
Nodes (5): LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds, LessonPanelPath

### Community 67 - "access"
Cohesion: 0.15
Nodes (34): owner(), resumeFor(), run(), clientActivity(), autosave(), Binding, catalog(), choices() (+26 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.08
Nodes (6): LessonPanelController, .editors, .remaining, .values, LessonPanelActions, LessonPanelLayout

### Community 69 - "LessonPanelSurface"
Cohesion: 0.10
Nodes (6): LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 70 - "observe.ts"
Cohesion: 0.17
Nodes (17): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+9 more)

### Community 72 - "filter.ts"
Cohesion: 0.18
Nodes (21): viewBaseline(), refresh(), reasons, clean(), fields(), hasCredentialAssignment(), slug(), localDay() (+13 more)

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.13
Nodes (24): inventoryHint, decode(), Fields, only(), proposalFrames(), record(), requestId(), capabilities() (+16 more)

### Community 74 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 75 - "inbox.js"
Cohesion: 0.18
Nodes (9): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessons(), problemPreview(), lessonOutcomes, lessonRead() (+1 more)

### Community 77 - "pilot.ts"
Cohesion: 0.20
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+3 more)

### Community 78 - "unassigned-review.ts"
Cohesion: 0.12
Nodes (26): decision(), Display, Host, Offer, reviewUnassigned(), fresh(), verify(), Selection (+18 more)

### Community 79 - "Equatable"
Cohesion: 0.32
Nodes (3): Installed, LessonLocation, FileIdentity

### Community 80 - "digest"
Cohesion: 0.25
Nodes (16): lessonInspection(), inspect(), projectPage(), panelChoice(), lessonSelection(), failures, reviewOnMac(), Installation (+8 more)

### Community 82 - "scope.ts"
Cohesion: 0.24
Nodes (19): inboxFull(), inboxCard(), confirmPrivateLesson(), reviewedWording(), dismissProposal(), awaitingReview(), previewInbox(), attested() (+11 more)

### Community 83 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 84 - "measure.ts"
Cohesion: 0.27
Nodes (10): testDescriptor(), manifestLimit, manifests(), compareInventory(), included(), inventory(), measureInventory(), Outcome (+2 more)

### Community 85 - "hook.ts"
Cohesion: 0.19
Nodes (10): claude, codex, cursor, desktop, grok, hook(), interactive(), normalize() (+2 more)

### Community 86 - "proposal-writers.ts"
Cohesion: 0.44
Nodes (10): checkoutRevision(), recipientKey(), validRecipient(), Consent, current(), initialWriters(), insert(), prepareWriters() (+2 more)

### Community 87 - "LessonMeasurement"
Cohesion: 0.15
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 90 - "inventoryGit"
Cohesion: 0.54
Nodes (8): inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining(), text()

### Community 91 - "check-grok.mjs"
Cohesion: 0.48
Nodes (5): check(), checkGrok(), healthy(), output(), registration()

### Community 93 - "configuration.ts"
Cohesion: 0.38
Nodes (6): args, autoSettings(), configuration(), file, settings(), clients

### Community 94 - "saved.ts"
Cohesion: 0.52
Nodes (6): canonicalCard(), savedToken(), containsSavedText(), savedHintTokens(), savedPage(), saves()

### Community 95 - "serveSuggestions"
Cohesion: 0.62
Nodes (7): hintContent(), serveSuggestions(), connected(), disconnect(), drain(), read(), send()

### Community 96 - "lessonCommand"
Cohesion: 0.80
Nodes (6): lessonCommand(), accept(), cancel(), display(), finish(), write()

### Community 97 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

## Knowledge Gaps
- **64 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+59 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 415 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Foundation` connect `Foundation` to `Folder`, `SignedInstallation`, `integer`, `.exchange`, `.init`, `flag`, `.validItem`, `ProposalEnrollment`, `LessonPanelInput`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _64 weakly-connected nodes found - possible missing edges._
- **Should `ProposalSettings` be split into smaller, more focused modules?**
  _Cohesion score 0.11428571428571428 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettings`, `LessonPanelController`, `LessonPanelSurface`, `LessonMeasurement`, `LessonWorkspace`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelController` connect `LessonPanelController` to `LessonMeasurement`, `LocalWebView`, `LessonWorkspace`, `LessonPanelInput`, `LessonPanelText`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06787330316742081 - nodes in this community are weakly interconnected._