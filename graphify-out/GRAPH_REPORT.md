# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 126 files · ~25,879 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 516 nodes · 1872 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4dc607e7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- mcp/serve.ts
- identity
- access.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- cli.ts
- ref_node_fs
- sharing/review.ts
- Panel
- build-review.sh
- validate.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 50 edges
2. `Store` - 47 edges
3. `access()` - 34 edges
4. `policy()` - 31 edges
5. `digest()` - 27 edges
6. `run()` - 26 edges
7. `fields()` - 21 edges
8. `Identity` - 20 edges
9. `clean()` - 19 edges
10. `reviewTask()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `run()` --indirect_call--> `macPanel()`  [INFERRED]
  server/cli.ts → server/agents/ask/mac.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs

## Import Cycles
- None detected.

## Communities (11 total, 1 thin omitted)

### Community 0 - "mcp/serve.ts"
Cohesion: 0.21
Nodes (11): desktopSignal(), signal, learningInstructions, learningTools, lessonMessage(), respond(), chatTools, discoveryTools (+3 more)

### Community 1 - "identity"
Cohesion: 0.07
Nodes (70): ask(), Show, reviewText(), transfer(), claude, codex, Approval, connect() (+62 more)

### Community 2 - "access.ts"
Cohesion: 0.10
Nodes (48): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+40 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "cli.ts"
Cohesion: 0.09
Nodes (54): args, autoSettings(), baselineConfig(), configuration(), file, settings(), launcher(), terminal() (+46 more)

### Community 8 - "ref_node_fs"
Cohesion: 0.05
Nodes (34): verify(), visit(), all, changes, sha, skill, cli, cwd (+26 more)

### Community 9 - "sharing/review.ts"
Cohesion: 0.19
Nodes (19): recordProof(), Card, Project, approveShare(), decision(), invalidate(), revokeShare(), catalog() (+11 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "validate.ts"
Cohesion: 0.06
Nodes (82): lessonCall(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance, guidanceSchema (+74 more)

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 93 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `access.ts`, `validate.ts`, `cli.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.06543235851041447 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `cli.ts` to `identity`, `access.ts`, `ref_node_fs`, `sharing/review.ts`, `validate.ts`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10329507589781563 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `identity`, `validate.ts`, `cli.ts`, `sharing/review.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._