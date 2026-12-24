# Graph Report - project-memory  (2026-12-24)

## Corpus Check
- 303 files · ~100,051 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .command 3, .plist 1)

## Summary
- 2037 nodes · 6168 edges · 94 communities (72 shown, 22 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 272 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `10dd78b1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- access
- ProposalSettingsView
- LessonChannel
- dashboard.ts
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
- validate_wiki_pr_body.cjs
- add-client.js
- mcp/serve.ts
- fields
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
- pip.js
- ref_node_fs
- clients.js
- ProposalProcess
- build-dashboard.sh
- ref_node_path
- activity.js
- identity
- client-details.js
- ProposalSettings
- SignedInstallation
- Activity
- install-dashboard.sh
- LessonLocation
- pilot.ts
- filters.js
- desktop-resume.ts
- DesktopSettings
- eligible.ts
- attempt.ts
- .exchange
- .init
- Foundation
- proposal-command.ts
- Bridge
- .installation
- lessons.js
- LessonPanelText
- LessonWorkspace
- .relay
- LessonPanelPicker
- LessonPanelInput
- installation.js
- loading.js
- ProposalInstallation
- LessonPanelLayout
- Store
- LessonPanelController
- LessonPanelSurface
- reply.ts
- .permitted
- LessonPanelPath
- proposal-protocol.ts
- LessonPanelColors
- inbox.js
- Reader
- State
- unassigned-review.ts
- DesktopEnrollment
- digest
- .permits
- scope.ts
- open
- Action
- cli.ts
- learningEpoch
- String
- integer
- .validItem
- Capacity
- DesktopEnrollment.Action
- ProposalEnrollment

## God Nodes (most connected - your core abstractions)
1. `identity()` - 78 edges
2. `Store` - 72 edges
3. `digest()` - 68 edges
4. `learningEpoch()` - 51 edges
5. `access()` - 47 edges
6. `policy()` - 42 edges
7. `fields()` - 37 edges
8. `ProposalSettings` - 34 edges
9. `Identity` - 33 edges
10. `LessonPanelController` - 31 edges

## Surprising Connections (you probably didn't know these)
- `verify()` --indirect_call--> `group()`  [INFERRED]
  server/projects/confirmed-writers.ts → scripts/mac/dashboard/Web/components.js
- `apply()` --indirect_call--> `stamp()`  [INFERRED]
  server/projects/desktop-enrollment.ts → scripts/mac/dashboard/connection-sample.mjs
- `.choice` --references--> `DesktopEnrollment`  [INFERRED]
  scripts/mac/dashboard/Native/DesktopSettingsActions.swift → scripts/mac/dashboard/Native/DesktopEnrollment.swift
- `.values` --references--> `LessonPanelText`  [INFERRED]
  scripts/mac/dashboard/Native/LessonPanel.swift → scripts/mac/dashboard/Native/LessonPanelText.swift
- `call()` --indirect_call--> `stamp()`  [INFERRED]
  server/sessions/conversation.ts → scripts/mac/dashboard/connection-sample.mjs

## Import Cycles
- None detected.

## Communities (94 total, 22 thin omitted)

### Community 0 - "access"
Cohesion: 0.15
Nodes (32): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+24 more)

### Community 1 - "ProposalSettingsView"
Cohesion: 0.20
Nodes (4): ClientChoice, .acceptsFirstResponder, .canBecomeKeyView, ProposalSettingsView

### Community 2 - "LessonChannel"
Cohesion: 0.19
Nodes (5): Enrollment, desktop, proposals, LessonChannel, .current

### Community 3 - "dashboard.ts"
Cohesion: 0.05
Nodes (93): destination, flat, grouped, note, properties, replacement, saveTools, text (+85 more)

### Community 4 - "Folder"
Cohesion: 0.11
Nodes (13): Folder, .current, Refusal, invalid, Selection, .enrollment, .labels, Problem (+5 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (35): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+27 more)

### Community 6 - "access.ts"
Cohesion: 0.19
Nodes (22): configure(), disable(), clearGrants(), key(), permission(), permissionSummary(), Recipient, setPermission() (+14 more)

### Community 7 - "save-request.ts"
Cohesion: 0.19
Nodes (14): address(), saveProposal(), Address, Attempt, Frame, reply(), saveRequest(), abort() (+6 more)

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
Cohesion: 0.12
Nodes (25): proposalSession(), assertion(), execute(), connectWriter(), bind(), select(), contention(), currentContributors() (+17 more)

### Community 13 - "proposal-registry.ts"
Cohesion: 0.18
Nodes (27): proposalSender(), setLearning(), approve(), changeEnrollment(), manageWriters(), publish(), interruptedRemoval(), membershipView() (+19 more)

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "mcp/serve.ts"
Cohesion: 0.16
Nodes (14): desktopSignal(), signal, manual(), learningInstructions, learningTools, lessonMessage(), respond(), serve() (+6 more)

### Community 17 - "fields"
Cohesion: 0.34
Nodes (13): approve(), evidence(), note(), section(), sections, readBaseline(), pending(), refresh() (+5 more)

### Community 19 - "inbox/provenance.ts"
Cohesion: 0.12
Nodes (38): DraftScope, lessonDraft(), canonicalCard(), inboxCard(), pendingRows, savedId(), storedCard(), uuid (+30 more)

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.25
Nodes (14): begin(), clientTransition(), failed(), labels, menu(), picker(), post(), query() (+6 more)

### Community 22 - "desktop-queue.ts"
Cohesion: 0.14
Nodes (40): connectDesktop(), pin(), capacity(), desktopCard(), fingerprint(), stage(), manageDesktop(), apply() (+32 more)

### Community 23 - "transitions.js"
Cohesion: 0.22
Nodes (19): animatePart(), canMove(), changesView(), depart(), direction(), enter(), glide, moveDeparture() (+11 more)

### Community 24 - "AppKit"
Cohesion: 0.11
Nodes (4): AppKit, Launch, render(), WebKit

### Community 25 - "LocalWebView"
Cohesion: 0.12
Nodes (4): LocalAssets, LocalWebView, .acceptsFirstResponder, .canBecomeKeyView

### Community 27 - "validate.ts"
Cohesion: 0.08
Nodes (53): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), DraftProposal, draftSchema (+45 more)

### Community 28 - "pip.js"
Cohesion: 0.40
Nodes (4): fitPip(), opts, pal, place()

### Community 29 - "ref_node_fs"
Cohesion: 0.16
Nodes (10): skill, input, web, isolatedHome(), defaultHome(), verify(), dashboardRequest(), operations (+2 more)

### Community 30 - "clients.js"
Cohesion: 0.50
Nodes (3): clientName(), clients, connections()

### Community 31 - "ProposalProcess"
Cohesion: 0.15
Nodes (5): ProposalAncestry, ProposalClient, .checkout, ProposalDirectory, ProposalProcess

### Community 34 - "ref_node_path"
Cohesion: 0.11
Nodes (21): verify(), visit(), environment(), sample(), check(), supported(), check(), checkCodex() (+13 more)

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "identity"
Cohesion: 0.17
Nodes (20): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved() (+12 more)

### Community 37 - "client-details.js"
Cohesion: 0.42
Nodes (8): availability, claudeCheck(), clientDetails(), desktopSteps(), editorSteps(), installationCard(), terminalCheck(), terminalCommand()

### Community 38 - "ProposalSettings"
Cohesion: 0.15
Nodes (4): ProposalSettings, .live, .report, .agents

### Community 39 - "SignedInstallation"
Cohesion: 0.07
Nodes (15): CodexDesktopInstallation, .buildLabel, CursorInstallation, Surface, editor, grokBuild, Kind, directory (+7 more)

### Community 42 - "LessonLocation"
Cohesion: 0.11
Nodes (7): Installed, LessonLocation, FileIdentity, Receipt, verifiedHash(), DashboardExchange, InstallDashboard

### Community 44 - "pilot.ts"
Cohesion: 0.09
Nodes (36): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+28 more)

### Community 46 - "desktop-resume.ts"
Cohesion: 0.13
Nodes (15): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), examples (+7 more)

### Community 47 - "DesktopSettings"
Cohesion: 0.19
Nodes (6): DesktopSettings, .active, .visible, .choice, .entry, DesktopSettingsView

### Community 48 - "eligible.ts"
Cohesion: 0.24
Nodes (14): recordProof(), Card, eligible(), Project, Proposal, withSource(), approveShare(), decision() (+6 more)

### Community 49 - "attempt.ts"
Cohesion: 0.11
Nodes (26): stamp(), Link, attempt(), close(), finish(), method(), Notice, Probe (+18 more)

### Community 50 - ".exchange"
Cohesion: 0.14
Nodes (3): LessonReceipt, .waiting, LessonReview

### Community 52 - "Foundation"
Cohesion: 0.19
Nodes (4): CryptoKit, Darwin, Foundation, Security

### Community 53 - "proposal-command.ts"
Cohesion: 0.12
Nodes (23): approvalDirectory(), lessonCommand(), accept(), cancel(), display(), finish(), write(), PanelItem (+15 more)

### Community 54 - "Bridge"
Cohesion: 0.16
Nodes (3): Bridge, .enrollmentSelection, .mayEnroll

### Community 56 - "lessons.js"
Cohesion: 0.39
Nodes (8): lessonBody(), lessonCard(), lessonClients, lessonEvidence, lessonLabel(), lessonReports(), lessonResults(), lessonSelect()

### Community 57 - "LessonPanelText"
Cohesion: 0.10
Nodes (5): LessonPanelField, .isFlipped, LessonPanelText, .undoManager, .writablePasteboardTypes

### Community 59 - ".relay"
Cohesion: 0.16
Nodes (7): .value, Mode, desktop, proposals, recall, ProposalExchange, ProposalLaunch

### Community 60 - "LessonPanelPicker"
Cohesion: 0.13
Nodes (3): LessonPanelPicker, .acceptsFirstResponder, .canBecomeKeyView

### Community 61 - "LessonPanelInput"
Cohesion: 0.11
Nodes (16): Correction, check, distinct, fix, .index, .message, problem, substantive (+8 more)

### Community 64 - "ProposalInstallation"
Cohesion: 0.18
Nodes (5): ProposalInstallation, .build, hex(), ProposalImage, ProposalSeal

### Community 66 - "LessonPanelLayout"
Cohesion: 0.10
Nodes (6): LessonPanelActions, LessonPanelButton, .acceptsFirstResponder, .canBecomeKeyView, .focusRingMaskBounds, LessonPanelLayout

### Community 67 - "Store"
Cohesion: 0.20
Nodes (19): resumeFor(), title(), autosave(), Binding, catalog(), choices(), choose(), reviewReference() (+11 more)

### Community 68 - "LessonPanelController"
Cohesion: 0.12
Nodes (4): LessonPanelController, .editors, .remaining, .values

### Community 69 - "LessonPanelSurface"
Cohesion: 0.13
Nodes (6): LessonPanelSurface, .headingY, .inset, .isFlipped, .small, .top

### Community 70 - "reply.ts"
Cohesion: 0.39
Nodes (8): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present()

### Community 73 - "proposal-protocol.ts"
Cohesion: 0.07
Nodes (54): testDescriptor(), inventoryGit(), checkHead(), comparison(), packages(), paths(), read(), remaining() (+46 more)

### Community 74 - "LessonPanelColors"
Cohesion: 0.14
Nodes (13): LessonPanelColors, .badge, .badgeText, .bar, .bright, .canvas, .error, .field (+5 more)

### Community 75 - "inbox.js"
Cohesion: 0.18
Nodes (9): inboxBody(), inboxCard(), inboxPreview(), inboxSource(), lessons(), problemPreview(), lessonOutcomes, lessonRead() (+1 more)

### Community 77 - "State"
Cohesion: 0.29
Nodes (7): State, enabled, off, requalify, stale, unavailable, unselected

### Community 78 - "unassigned-review.ts"
Cohesion: 0.11
Nodes (28): panelChoice(), decision(), Display, Host, Offer, reviewUnassigned(), fresh(), verify() (+20 more)

### Community 79 - "DesktopEnrollment"
Cohesion: 0.19
Nodes (8): Change, DesktopEnrollment, Entry, Target, .limit, .mainChange, .otherApprovals, .summary

### Community 80 - "digest"
Cohesion: 0.20
Nodes (20): approved(), lessonInspection(), inspect(), projectPage(), fingerprint(), lessonDestination(), lessonSelection(), failures (+12 more)

### Community 82 - "scope.ts"
Cohesion: 0.22
Nodes (19): LessonDraft, inboxFull(), dismissProposal(), membership(), pendingGroups(), scopedWriters, previewInbox(), reviewPage() (+11 more)

### Community 83 - "open"
Cohesion: 0.67
Nodes (7): open(), begin(), check(), end(), request(), stop(), verify()

### Community 84 - "Action"
Cohesion: 0.33
Nodes (5): Action, enable, requalify, reset, revoke

### Community 85 - "cli.ts"
Cohesion: 0.10
Nodes (29): claude, codex, args, autoSettings(), baselineConfig(), configuration(), file, settings() (+21 more)

### Community 86 - "learningEpoch"
Cohesion: 0.22
Nodes (23): storage(), confirmedWriters(), current(), verify(), Scope, learningEpoch(), membership(), checkoutRevision() (+15 more)

### Community 87 - "String"
Cohesion: 0.15
Nodes (13): LessonMeasurement, .badge, compared, contradicted, .detail, .statement, unassociated, unavailable (+5 more)

### Community 88 - "integer"
Cohesion: 0.30
Nodes (3): flag(), integer(), Reply

### Community 90 - "Capacity"
Cohesion: 0.33
Nodes (6): Capacity, available, combined, installation, pending, rate

### Community 91 - "DesktopEnrollment.Action"
Cohesion: 0.33
Nodes (3): DesktopEnrollment.Action, .destructive, .title

## Knowledge Gaps
- **95 isolated node(s):** `refused`, `recoveryRequired`, `LC_ALL`, `.mayEnroll`, `.enrollmentSelection` (+90 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 467 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Foundation` connect `Foundation` to `Folder`, `SignedInstallation`, `Activity`, `.exchange`, `.init`, `integer`, `.validItem`, `ProposalEnrollment`, `LessonPanelInput`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `refused`, `recoveryRequired`, `LC_ALL` to the rest of the system?**
  _95 weakly-connected nodes found - possible missing edges._
- **Should `access` be split into smaller, more focused modules?**
  _Cohesion score 0.14583333333333334 - nodes in this community are weakly interconnected._
- **Why does `ProposalSettings` connect `ProposalSettings` to `ProposalSettingsView`, `LessonChannel`, `Folder`, `DesktopSettings`, `Dashboard`, `AppKit`, `LocalWebView`, `LessonWorkspace`, `ProposalEnrollment`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `dashboard.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050146799765120376 - nodes in this community are weakly interconnected._
- **Why does `LessonPanelInput` connect `LessonPanelInput` to `ProposalSettingsView`, `LessonPanelLayout`, `LessonPanelController`, `ProposalSettings`, `String`, `LessonWorkspace`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Folder` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._