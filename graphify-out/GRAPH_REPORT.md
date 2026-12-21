# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 534 nodes · 1917 edges · 12 communities (11 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `53ee76be`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- identity
- agents/connection.ts
- access.ts
- ref_node_fs
- publish-refresh.cjs
- sharing/review.ts
- pilot.ts
- mcp/serve.ts
- Panel
- validate_pr_body.cjs
- build-review.sh

## God Nodes (most connected - your core abstractions)
1. `identity()` - 51 edges
2. `Store` - 47 edges
3. `access()` - 34 edges
4. `policy()` - 31 edges
5. `digest()` - 27 edges
6. `run()` - 26 edges
7. `Identity` - 21 edges
8. `fields()` - 21 edges
9. `connect()` - 21 edges
10. `clean()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `run()` --calls--> `access()`  [EXTRACTED]
  server/lessons/call.ts → server/store/access.ts
- `request()` --indirect_call--> `source()`  [INFERRED]
  server/agents/codex/pilot.ts → server/lessons/source.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `current()` --calls--> `identity()`  [EXTRACTED]
  server/sessions/operator.ts → server/projects/identity.ts

## Import Cycles
- None detected.

## Communities (12 total, 1 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.07
Nodes (66): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+58 more)

### Community 1 - "identity"
Cohesion: 0.07
Nodes (65): macPanel(), claude, codex, args, autoSettings(), baselineConfig(), configuration(), file (+57 more)

### Community 2 - "agents/connection.ts"
Cohesion: 0.07
Nodes (64): ask(), Show, reviewText(), transfer(), Approval, connect(), check(), disconnect() (+56 more)

### Community 3 - "access.ts"
Cohesion: 0.11
Nodes (46): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+38 more)

### Community 4 - "ref_node_fs"
Cohesion: 0.05
Nodes (35): verify(), visit(), all, changes, sha, skill, cli, cwd (+27 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 6 - "sharing/review.ts"
Cohesion: 0.16
Nodes (21): Card, Project, approveShare(), decision(), invalidate(), revokeShare(), setLearning(), localDay() (+13 more)

### Community 7 - "pilot.ts"
Cohesion: 0.13
Nodes (21): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, record() (+13 more)

### Community 8 - "mcp/serve.ts"
Cohesion: 0.15
Nodes (14): desktopSignal(), signal, observationSchema, signalSchema, learningInstructions, learningTools, lessonMessage(), respond() (+6 more)

### Community 9 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 99 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `agents/connection.ts`, `access.ts`, `pilot.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06794783802333562 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `identity` to `validate.ts`, `agents/connection.ts`, `access.ts`, `ref_node_fs`, `sharing/review.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.07410004675081813 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `validate.ts`, `identity`, `agents/connection.ts`, `sharing/review.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06631578947368422 - nodes in this community are weakly interconnected._