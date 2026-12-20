# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 127 files · ~26,146 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 522 nodes · 1883 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fea2727c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- request.ts
- agents/connection.ts
- Store
- publish-refresh.cjs
- validate_pr_body.cjs
- identity
- observe.ts
- attempt.ts
- cli.ts
- access.ts
- Panel
- build-review.sh
- validate.ts
- validate_wiki_pr_body.cjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 50 edges
2. `Store` - 47 edges
3. `access()` - 34 edges
4. `policy()` - 31 edges
5. `digest()` - 27 edges
6. `run()` - 26 edges
7. `fields()` - 21 edges
8. `Identity` - 20 edges
9. `connect()` - 19 edges
10. `clean()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `run()` --indirect_call--> `disable()`  [INFERRED]
  server/cli.ts → server/projects/configure.ts
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (14 total, 1 thin omitted)

### Community 0 - "request.ts"
Cohesion: 0.12
Nodes (22): desktopSignal(), signal, refresh(), trial(), workflows, learningInstructions, learningTools, lessonMessage() (+14 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.08
Nodes (56): ask(), Show, reviewText(), transfer(), Approval, connect(), check(), disconnect() (+48 more)

### Community 2 - "Store"
Cohesion: 0.21
Nodes (28): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+20 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "identity"
Cohesion: 0.12
Nodes (32): claude, codex, cursor, desktop, grok, clients, hook(), normalize() (+24 more)

### Community 6 - "observe.ts"
Cohesion: 0.14
Nodes (20): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+12 more)

### Community 7 - "attempt.ts"
Cohesion: 0.11
Nodes (20): consultation(), Link, Guidance, attempt(), close(), finish(), method(), Probe (+12 more)

### Community 8 - "cli.ts"
Cohesion: 0.05
Nodes (49): verify(), visit(), all, changes, sha, skill, cli, cwd (+41 more)

### Community 9 - "access.ts"
Cohesion: 0.18
Nodes (24): run(), configure(), disable(), clearGrants(), key(), permission(), Recipient, setPermission() (+16 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "validate.ts"
Cohesion: 0.07
Nodes (65): lessonCall(), attemptKey(), recordCandidate(), skipped, compare(), Field, guidanceSchema, narrative (+57 more)

### Community 13 - "validate_wiki_pr_body.cjs"
Cohesion: 0.25
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 96 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `agents/connection.ts`, `Store`, `cli.ts`, `access.ts`, `validate.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `request.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12096774193548387 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `request.ts`, `agents/connection.ts`, `Store`, `identity`, `cli.ts`, `validate.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0825508607198748 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `Store` to `request.ts`, `agents/connection.ts`, `identity`, `observe.ts`, `access.ts`, `validate.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._