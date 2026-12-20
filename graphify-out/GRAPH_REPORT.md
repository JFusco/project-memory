# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 110 files · ~21,983 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 447 nodes · 1579 edges · 13 communities (12 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3d0bc66f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- identity
- agents/connection.ts
- access.ts
- publish-refresh.cjs
- validate_pr_body.cjs
- ask/review.ts
- terminal.ts
- identity.ts
- cli.ts
- compatibility.ts
- Panel
- build-review.sh
- validate.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 46 edges
2. `Store` - 40 edges
3. `policy()` - 31 edges
4. `access()` - 27 edges
5. `run()` - 26 edges
6. `digest()` - 25 edges
7. `request()` - 22 edges
8. `fields()` - 21 edges
9. `clean()` - 19 edges
10. `Identity` - 19 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/operator.ts → server/baseline/read.ts
- `run()` --indirect_call--> `disable()`  [INFERRED]
  server/cli.ts → server/projects/configure.ts
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts

## Import Cycles
- None detected.

## Communities (13 total, 1 thin omitted)

### Community 0 - "identity"
Cohesion: 0.24
Nodes (20): checkpoint(), details(), current(), resume(), resumeFor(), save(), saveFor(), recall() (+12 more)

### Community 1 - "agents/connection.ts"
Cohesion: 0.09
Nodes (55): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+47 more)

### Community 2 - "access.ts"
Cohesion: 0.10
Nodes (46): trial(), workflows, countActivity(), lengthBand(), context(), cues, observe(), bands (+38 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.06
Nodes (33): all, changes, sha, detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex() (+25 more)

### Community 4 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 5 - "ask/review.ts"
Cohesion: 0.12
Nodes (14): cli, cwd, env, home, render, root, skill, windowPath (+6 more)

### Community 6 - "terminal.ts"
Cohesion: 0.24
Nodes (8): foregroundMode(), blockedModes, Host, launcher(), terminal(), codexHost(), excludedModes(), interactive()

### Community 7 - "identity.ts"
Cohesion: 0.12
Nodes (29): claude, codex, cursor, desktop, grok, hook(), validWorkspace(), approve() (+21 more)

### Community 8 - "cli.ts"
Cohesion: 0.07
Nodes (40): verify(), visit(), skill, macPanel(), args, autoSettings(), baselineConfig(), configuration() (+32 more)

### Community 9 - "compatibility.ts"
Cohesion: 0.23
Nodes (14): recordProof(), setLearning(), expire(), catalog(), checkCompatibility(), supportedLayouts(), initializeDiscovery(), hasLearning() (+6 more)

### Community 10 - "Panel"
Cohesion: 0.33
Nodes (4): AppKit, Panel, reviewText(), show()

### Community 12 - "validate.ts"
Cohesion: 0.10
Nodes (34): attemptKey(), recordCandidate(), skipped, Field, Guidance, guidanceSchema, narrative, Observation (+26 more)

## Knowledge Gaps
- **1 isolated node(s):** `AppKit`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 84 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `agents/connection.ts`, `access.ts`, `ask/review.ts`, `terminal.ts`, `identity.ts`, `cli.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `run()` (e.g. with `macPanel()` and `terminal()`) actually correct?**
  _`run()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `AppKit` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09399585921325052 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `agents/connection.ts` to `identity`, `access.ts`, `terminal.ts`, `identity.ts`, `cli.ts`, `compatibility.ts`, `validate.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10367762128325508 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `identity`, `agents/connection.ts`, `identity.ts`, `compatibility.ts`, `validate.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._