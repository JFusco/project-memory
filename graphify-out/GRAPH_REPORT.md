# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 143 files · ~31,688 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 620 nodes · 2213 edges · 13 communities (12 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `be2eefc9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- identity
- agents/connection.ts
- access.ts
- totals.ts
- publish-refresh.cjs
- ask/review.ts
- pilot.ts
- compatibility.ts
- Panel
- validate_pr_body.cjs
- build-review.sh
- cli.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 61 edges
2. `Store` - 47 edges
3. `access()` - 38 edges
4. `policy()` - 31 edges
5. `digest()` - 28 edges
6. `run()` - 27 edges
7. `Identity` - 27 edges
8. `localReview()` - 24 edges
9. `fields()` - 23 edges
10. `connect()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `run()` --indirect_call--> `macPanel()`  [INFERRED]
  server/cli.ts → server/agents/ask/mac.ts
- `request()` --indirect_call--> `source()`  [INFERRED]
  server/agents/codex/pilot.ts → server/lessons/source.ts
- `select()` --indirect_call--> `pending()`  [INFERRED]
  server/sessions/local-review.ts → server/baseline/review.ts
- `run()` --indirect_call--> `disable()`  [INFERRED]
  server/cli.ts → server/projects/configure.ts

## Import Cycles
- None detected.

## Communities (13 total, 1 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.07
Nodes (71): lessonCall(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance, guidanceSchema (+63 more)

### Community 1 - "identity"
Cohesion: 0.13
Nodes (28): claude, codex, cursor, desktop, grok, clients, hook(), normalize() (+20 more)

### Community 2 - "agents/connection.ts"
Cohesion: 0.08
Nodes (65): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+57 more)

### Community 3 - "access.ts"
Cohesion: 0.09
Nodes (61): viewBaseline(), refresh(), countActivity(), lengthBand(), context(), cues, observe(), bands (+53 more)

### Community 4 - "totals.ts"
Cohesion: 0.20
Nodes (12): attempt(), close(), finish(), method(), bucket(), counters(), forProject(), Grade (+4 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.06
Nodes (33): all, changes, sha, detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex() (+25 more)

### Community 6 - "ask/review.ts"
Cohesion: 0.09
Nodes (30): demo, choice(), macPanel(), reviewPanel(), windowPath, ask(), Panel, Show (+22 more)

### Community 7 - "pilot.ts"
Cohesion: 0.05
Nodes (61): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+53 more)

### Community 8 - "compatibility.ts"
Cohesion: 0.27
Nodes (12): setLearning(), localDay(), expire(), catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), hasLearning() (+4 more)

### Community 9 - "Panel"
Cohesion: 0.19
Nodes (5): AppKit, Panel, reviewText(), show(), render()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 14 - "cli.ts"
Cohesion: 0.06
Nodes (45): verify(), visit(), skill, cli, cwd, env, home, render (+37 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `agents/connection.ts`, `access.ts`, `ask/review.ts`, `pilot.ts`, `cli.ts`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0658454647256439 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `agents/connection.ts` to `validate.ts`, `identity`, `access.ts`, `compatibility.ts`, `cli.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.1292929292929293 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `validate.ts`, `identity`, `agents/connection.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08132911392405064 - nodes in this community are weakly interconnected._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09088639200998752 - nodes in this community are weakly interconnected._