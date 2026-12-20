# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 123 files · ~24,651 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 490 nodes · 1802 edges · 13 communities (12 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fbafec5c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- identity
- access.ts
- bind.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- cli.ts
- capture/activity.ts
- reply.ts
- ref_node_child_process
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
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts
- `run()` --calls--> `access()`  [EXTRACTED]
  server/lessons/call.ts → server/store/access.ts

## Import Cycles
- None detected.

## Communities (13 total, 1 thin omitted)

### Community 0 - "identity"
Cohesion: 0.11
Nodes (39): claude, codex, cursor, desktop, grok, launcher(), terminal(), clients (+31 more)

### Community 1 - "access.ts"
Cohesion: 0.09
Nodes (58): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+50 more)

### Community 2 - "bind.ts"
Cohesion: 0.20
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+19 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "cli.ts"
Cohesion: 0.06
Nodes (56): verify(), visit(), skill, macPanel(), windowPath, ask(), Panel, Show (+48 more)

### Community 6 - "capture/activity.ts"
Cohesion: 0.12
Nodes (21): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+13 more)

### Community 7 - "reply.ts"
Cohesion: 0.33
Nodes (9): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+1 more)

### Community 8 - "ref_node_child_process"
Cohesion: 0.07
Nodes (20): all, changes, sha, cli, cwd, env, home, render (+12 more)

### Community 9 - "sharing/review.ts"
Cohesion: 0.22
Nodes (16): Card, Project, approveShare(), decision(), invalidate(), revokeShare(), catalog(), checkCompatibility() (+8 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "validate.ts"
Cohesion: 0.08
Nodes (50): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+42 more)

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 87 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `access.ts`, `bind.ts`, `validate.ts`, `cli.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.10586811857229281 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `identity`, `bind.ts`, `cli.ts`, `capture/activity.ts`, `sharing/review.ts`, `validate.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0949367088607595 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `identity`, `bind.ts`, `cli.ts`, `capture/activity.ts`, `sharing/review.ts`, `validate.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._