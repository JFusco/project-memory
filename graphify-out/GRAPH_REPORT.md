# Graph Report - project-memory  (2026-12-19)

## Corpus Check
- 68 files · ~12,354 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 254 nodes · 820 edges · 10 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c748bef8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- access.ts
- identity.ts
- Local viewer and storage safety
- cli.ts
- Pull request checks
- request.ts
- hook.ts
- terminal.ts
- validate_wiki_pr_body.cjs

## God Nodes (most connected - your core abstractions)
1. `identity()` - 24 edges
2. `policy()` - 24 edges
3. `run()` - 22 edges
4. `Store` - 22 edges
5. `request()` - 22 edges
6. `access()` - 16 edges
7. `clean()` - 15 edges
8. `fields()` - 15 edges
9. `digest()` - 14 edges
10. `operate()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `verifyBase()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → scripts/graphify/map-files.cjs
- `refreshNeeded()` --indirect_call--> `isMapInput()`  [INFERRED]
  scripts/graphify/refresh.cjs → scripts/graphify/map-files.cjs
- `isRefreshPR()` --calls--> `mapOnly()`  [EXTRACTED]
  scripts/graphify/refresh-pr.cjs → scripts/graphify/map-files.cjs
- `configuration()` --calls--> `exact()`  [EXTRACTED]
  server/agents/configuration.ts → server/privacy/filter.ts

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.09
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "access.ts"
Cohesion: 0.16
Nodes (19): countActivity(), lengthBand(), bands, collector, promptLimit, reasons, SkipReason, skip() (+11 more)

### Community 2 - "identity.ts"
Cohesion: 0.24
Nodes (19): approve(), ownerGone(), evidence(), note(), Note, Section, section(), sections (+11 more)

### Community 3 - "Local viewer and storage safety"
Cohesion: 0.16
Nodes (14): verify(), visit(), all, changes, sha, defaultHome(), owned(), storage() (+6 more)

### Community 4 - "cli.ts"
Cohesion: 0.12
Nodes (23): args, autoSettings(), baselineConfig(), configuration(), file, settings(), terminalBaseline(), clients (+15 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "request.ts"
Cohesion: 0.20
Nodes (25): baselineContext(), refresh(), record(), checkpoint(), details(), correct(), claim(), clean() (+17 more)

### Community 7 - "hook.ts"
Cohesion: 0.12
Nodes (19): claude, codex, cursor, desktop, grok, hook(), validWorkspace(), firstContext() (+11 more)

### Community 8 - "terminal.ts"
Cohesion: 0.24
Nodes (8): foregroundMode(), blockedModes, Host, launcher(), terminal(), codexHost(), excludedModes(), interactive()

### Community 9 - "validate_wiki_pr_body.cjs"
Cohesion: 0.33
Nodes (5): { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync }

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity.ts` to `terminal.ts`, `cli.ts`, `request.ts`, `hook.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.08943089430894309 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `Local viewer and storage safety`, `cli.ts`, `request.ts`, `hook.ts`, `terminal.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11895161290322581 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `cli.ts` to `access.ts`, `identity.ts`, `request.ts`, `hook.ts`, `terminal.ts`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `hook.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11954022988505747 - nodes in this community are weakly interconnected._