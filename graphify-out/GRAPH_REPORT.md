# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 139 files · ~29,793 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 584 nodes · 2093 edges · 17 communities (16 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 52 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32b108af`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- identity
- access.ts
- access.ts
- ref_node_fs
- publish-refresh.cjs
- desktop-resume.ts
- pilot.ts
- grants.ts
- Panel
- validate_pr_body.cjs
- build-review.sh
- ask/review.ts
- observe.ts
- cli.ts
- demo.mjs
- terminal.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 56 edges
2. `Store` - 47 edges
3. `access()` - 39 edges
4. `policy()` - 31 edges
5. `run()` - 27 edges
6. `digest()` - 27 edges
7. `Identity` - 24 edges
8. `connect()` - 21 edges
9. `fields()` - 21 edges
10. `localReview()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `run()` --indirect_call--> `macPanel()`  [INFERRED]
  server/cli.ts → server/agents/ask/mac.ts
- `request()` --indirect_call--> `source()`  [INFERRED]
  server/agents/codex/pilot.ts → server/lessons/source.ts
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `available()` --indirect_call--> `owner()`  [INFERRED]
  server/sessions/local-review.ts → server/baseline/read.ts

## Import Cycles
- None detected.

## Communities (17 total, 1 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.05
Nodes (84): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+76 more)

### Community 1 - "identity"
Cohesion: 0.09
Nodes (46): claude, codex, cursor, desktop, grok, clients, hook(), normalize() (+38 more)

### Community 2 - "access.ts"
Cohesion: 0.11
Nodes (49): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+41 more)

### Community 3 - "access.ts"
Cohesion: 0.23
Nodes (24): baselineContext(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+16 more)

### Community 4 - "ref_node_fs"
Cohesion: 0.19
Nodes (11): verify(), visit(), skill, owned(), storage(), checkSidecars(), stat(), storeFile() (+3 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.06
Nodes (33): all, changes, sha, detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex() (+25 more)

### Community 6 - "desktop-resume.ts"
Cohesion: 0.27
Nodes (7): choice(), macPanel(), reviewPanel(), windowPath, desktopHost(), desktopResume(), resumeSaved()

### Community 7 - "pilot.ts"
Cohesion: 0.06
Nodes (49): demo, automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat() (+41 more)

### Community 8 - "grants.ts"
Cohesion: 0.15
Nodes (24): desktopTitles(), approved(), timely(), Invocation, keyOf(), matches(), phases, present() (+16 more)

### Community 9 - "Panel"
Cohesion: 0.19
Nodes (5): AppKit, Panel, reviewText(), show(), render()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "ask/review.ts"
Cohesion: 0.40
Nodes (7): ask(), Panel, Show, reviewText(), savedTime(), transfer(), Operator

### Community 13 - "observe.ts"
Cohesion: 0.12
Nodes (24): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+16 more)

### Community 14 - "cli.ts"
Cohesion: 0.18
Nodes (17): args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminalBaseline(), manual() (+9 more)

### Community 15 - "demo.mjs"
Cohesion: 0.20
Nodes (7): cli, cwd, env, home, render, root, skill

### Community 16 - "terminal.ts"
Cohesion: 0.24
Nodes (8): foregroundMode(), blockedModes, Host, launcher(), terminal(), codexHost(), excludedModes(), interactive()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `access.ts`, `access.ts`, `desktop-resume.ts`, `pilot.ts`, `grants.ts`, `ask/review.ts`, `cli.ts`, `terminal.ts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `run()` (e.g. with `macPanel()` and `terminal()`) actually correct?**
  _`run()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05347871235721703 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `validate.ts`, `identity`, `access.ts`, `ref_node_fs`, `grants.ts`, `observe.ts`, `cli.ts`, `terminal.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.09054325955734406 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `validate.ts`, `identity`, `access.ts`, `grants.ts`, `observe.ts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11375291375291376 - nodes in this community are weakly interconnected._