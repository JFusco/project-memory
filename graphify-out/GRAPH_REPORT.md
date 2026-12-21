# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 176 files · ~45,272 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: .plist 1, .command 1)

## Summary
- 923 nodes · 2793 edges · 41 communities (28 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 84 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ec3740cb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- ref_node_fs
- identity
- access.ts
- Selection
- publish-refresh.cjs
- desktop-resume.ts
- save-request.ts
- ref_node_child_process
- Panel
- validate_pr_body.cjs
- build-review.sh
- Bridge
- cli.ts
- validate_wiki_pr_body.cjs
- add-client.js
- hook.ts
- dashboard.ts
- Dashboard
- check-claude.mjs
- pages.js
- navigation.js
- terminal.ts
- transitions.js
- AppKit
- LocalWebView
- LocalAssets
- pip.js
- render
- clients.js
- build-dashboard.sh
- architecture.mjs
- activity.js
- changed.mjs
- client-details.js
- install-dashboard.sh

## God Nodes (most connected - your core abstractions)
1. `identity()` - 64 edges
2. `Store` - 49 edges
3. `access()` - 38 edges
4. `policy()` - 36 edges
5. `digest()` - 31 edges
6. `Identity` - 29 edges
7. `run()` - 28 edges
8. `fields()` - 26 edges
9. `Dashboard` - 25 edges
10. `localReview()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/mac/dashboard/Web/components.js
- `Bridge` --calls--> `Selection`  [INFERRED]
  scripts/mac/dashboard/Native/Bridge.swift → scripts/mac/dashboard/Native/Selection.swift
- `run()` --indirect_call--> `macPanel()`  [INFERRED]
  server/cli.ts → server/agents/ask/mac.ts
- `request()` --indirect_call--> `source()`  [INFERRED]
  server/agents/codex/pilot.ts → server/lessons/source.ts
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts

## Import Cycles
- None detected.

## Communities (41 total, 13 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.05
Nodes (83): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+75 more)

### Community 1 - "ref_node_fs"
Cohesion: 0.21
Nodes (13): skill, isolatedHome(), defaultHome(), owned(), storage(), checkSidecars(), stat(), storeFile() (+5 more)

### Community 2 - "identity"
Cohesion: 0.05
Nodes (101): ask(), Panel, Show, replacement(), reviewText(), savedTime(), transfer(), resumeSaved() (+93 more)

### Community 3 - "access.ts"
Cohesion: 0.12
Nodes (43): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+35 more)

### Community 4 - "Selection"
Cohesion: 0.06
Nodes (17): Darwin, Foundation, Folder, .current, Refusal, invalid, Selection, .labels (+9 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (34): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+26 more)

### Community 6 - "desktop-resume.ts"
Cohesion: 0.13
Nodes (15): demo, choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopReview(), examples (+7 more)

### Community 7 - "save-request.ts"
Cohesion: 0.05
Nodes (61): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+53 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.11
Nodes (12): cli, cwd, env, home, render, root, skill, foregroundMode() (+4 more)

### Community 9 - "Panel"
Cohesion: 0.39
Nodes (3): Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "Bridge"
Cohesion: 0.07
Nodes (7): Activity, Bridge, Reader, .stopped, flag(), integer(), Reply

### Community 13 - "cli.ts"
Cohesion: 0.16
Nodes (17): args, autoSettings(), baselineConfig(), configuration(), file, settings(), clients, manual() (+9 more)

### Community 14 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 15 - "add-client.js"
Cohesion: 0.39
Nodes (8): appNames, clientAction(), clientList(), clientOptions, filterClients(), matchesApp(), showApps(), showClient()

### Community 16 - "hook.ts"
Cohesion: 0.19
Nodes (10): claude, codex, cursor, desktop, grok, hook(), normalize(), validWorkspace() (+2 more)

### Community 17 - "dashboard.ts"
Cohesion: 0.09
Nodes (47): readBaseline(), viewBaseline(), refresh(), reasons, fields(), slug(), disable(), permissionSummary() (+39 more)

### Community 19 - "check-claude.mjs"
Cohesion: 0.47
Nodes (3): restrictedServer(), sample(), supported()

### Community 20 - "pages.js"
Cohesion: 0.33
Nodes (13): escapeText(), heading(), issue(), link(), missing(), overview(), panel(), reasons (+5 more)

### Community 21 - "navigation.js"
Cohesion: 0.29
Nodes (11): failed(), labels, menu(), picker(), post(), query(), render(), screenRoot (+3 more)

### Community 22 - "terminal.ts"
Cohesion: 0.53
Nodes (5): launcher(), terminal(), terminalBaseline(), interactive(), baselineContext()

### Community 23 - "transitions.js"
Cohesion: 0.29
Nodes (9): canMove(), ease, reduced, runMotion(), runningMotions, showMotion(), stopMotion(), tabGroups (+1 more)

### Community 24 - "AppKit"
Cohesion: 0.31
Nodes (3): AppKit, Launch, WebKit

### Community 28 - "pip.js"
Cohesion: 0.40
Nodes (4): fitPip(), opts, pal, place()

### Community 30 - "clients.js"
Cohesion: 0.50
Nodes (3): clientName(), clients, connections()

### Community 35 - "activity.js"
Cohesion: 0.21
Nodes (11): activity, client(), dashboard(), displayTask(), eventNames, explore(), omitLabels, pageControls() (+3 more)

### Community 36 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

### Community 37 - "client-details.js"
Cohesion: 0.67
Nodes (3): availability, claudeCheck(), clientDetails()

## Knowledge Gaps
- **9 isolated node(s):** `Security`, `refused`, `recoveryRequired`, `LC_ALL`, `.contents` (+4 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 218 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `access.ts`, `desktop-resume.ts`, `save-request.ts`, `cli.ts`, `hook.ts`, `dashboard.ts`, `terminal.ts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `Security`, `refused`, `recoveryRequired` to the rest of the system?**
  _9 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05419639823309548 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `validate.ts` to `ref_node_fs`, `identity`, `access.ts`, `cli.ts`, `hook.ts`, `dashboard.ts`, `terminal.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.054684095860566447 - nodes in this community are weakly interconnected._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12400793650793651 - nodes in this community are weakly interconnected._
- **Should `Selection` be split into smaller, more focused modules?**
  _Cohesion score 0.05989110707803993 - nodes in this community are weakly interconnected._