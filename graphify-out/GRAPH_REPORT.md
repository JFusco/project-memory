# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 118 files · ~23,914 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 476 nodes · 1755 edges · 17 communities (16 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `28ff1e14`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- identity
- agents/connection.ts
- access.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- mcp/serve.ts
- ref_node_child_process
- cli.ts
- compatibility.ts
- Panel
- build-review.sh
- validate.ts
- refresh.cjs
- demo.mjs
- detail-html.cjs
- validate_wiki_pr_body.cjs
- changed.mjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 49 edges
2. `Store` - 45 edges
3. `access()` - 34 edges
4. `policy()` - 31 edges
5. `digest()` - 27 edges
6. `run()` - 26 edges
7. `request()` - 22 edges
8. `fields()` - 21 edges
9. `clean()` - 19 edges
10. `Identity` - 19 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `current()` --calls--> `identity()`  [EXTRACTED]
  server/sessions/operator.ts → server/projects/identity.ts

## Import Cycles
- None detected.

## Communities (17 total, 1 thin omitted)

### Community 0 - "identity"
Cohesion: 0.12
Nodes (34): claude, codex, cursor, desktop, grok, launcher(), terminal(), hook() (+26 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.09
Nodes (54): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+46 more)

### Community 2 - "access.ts"
Cohesion: 0.14
Nodes (41): refresh(), observe(), record(), summarize(), checkpoint(), details(), correct(), claim() (+33 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.20
Nodes (8): { execFileSync }, git(), publish(), { setTimeout: delay }, verifyBase(), readRefreshPR(), mergeCheckState(), required

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "mcp/serve.ts"
Cohesion: 0.21
Nodes (11): desktopSignal(), signal, learningInstructions, learningTools, lessonMessage(), respond(), chatTools, discoveryTools (+3 more)

### Community 6 - "ref_node_child_process"
Cohesion: 0.23
Nodes (5): foregroundMode(), blockedModes, Host, codexHost(), excludedModes()

### Community 8 - "cli.ts"
Cohesion: 0.07
Nodes (44): verify(), visit(), skill, macPanel(), windowPath, ask(), Panel, Show (+36 more)

### Community 9 - "compatibility.ts"
Cohesion: 0.10
Nodes (29): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+21 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "validate.ts"
Cohesion: 0.08
Nodes (56): lessonCall(), attemptKey(), recordCandidate(), skipped, Field, Guidance, guidanceSchema, narrative (+48 more)

### Community 13 - "refresh.cjs"
Cohesion: 0.26
Nodes (12): changedPaths(), { execFileSync }, files, isMapInput(), mapOnly(), { appendFileSync, readFileSync }, { execFileSync }, mappedCommit() (+4 more)

### Community 14 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 15 - "detail-html.cjs"
Cohesion: 0.36
Nodes (5): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex()

### Community 16 - "validate_wiki_pr_body.cjs"
Cohesion: 0.33
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

### Community 17 - "changed.mjs"
Cohesion: 0.50
Nodes (3): all, changes, sha

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 84 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `cli.ts`, `agents/connection.ts`, `access.ts`, `validate.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.11607843137254902 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `identity`, `agents/connection.ts`, `access.ts`, `compatibility.ts`, `validate.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09306409130816505 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `identity`, `agents/connection.ts`, `cli.ts`, `compatibility.ts`, `validate.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14383923849814914 - nodes in this community are weakly interconnected._