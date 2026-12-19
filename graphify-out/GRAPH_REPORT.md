# Graph Report - project-memory  (2026-12-19)

## Corpus Check
- 74 files · ~13,725 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 287 nodes · 965 edges · 9 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a4680c90`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- request.ts
- cli.ts
- Pull request checks
- bind.ts
- access.ts
- agents/connection.ts
- ref_node_fs
- hook.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 29 edges
2. `policy()` - 27 edges
3. `Store` - 26 edges
4. `run()` - 23 edges
5. `request()` - 22 edges
6. `access()` - 18 edges
7. `digest()` - 17 edges
8. `clean()` - 15 edges
9. `fields()` - 15 edges
10. `Identity` - 14 edges

## Surprising Connections (you probably didn't know these)
- `check()` --indirect_call--> `verify()`  [INFERRED]
  server/agents/connection.ts → server/store/file.ts
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `run()` --indirect_call--> `disable()`  [INFERRED]
  server/cli.ts → server/projects/configure.ts
- `run()` --indirect_call--> `key()`  [INFERRED]
  server/cli.ts → server/sessions/connection.ts
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts

## Import Cycles
- None detected.

## Communities (9 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 2 - "request.ts"
Cohesion: 0.18
Nodes (26): approve(), evidence(), note(), Note, Section, section(), sections, owner() (+18 more)

### Community 4 - "cli.ts"
Cohesion: 0.11
Nodes (21): args, autoSettings(), baselineConfig(), configuration(), file, settings(), clients, clear() (+13 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "bind.ts"
Cohesion: 0.23
Nodes (23): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+15 more)

### Community 7 - "access.ts"
Cohesion: 0.11
Nodes (26): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+18 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.23
Nodes (17): Approval, connect(), check(), ended(), inspect(), owners, Peer, Verify (+9 more)

### Community 9 - "ref_node_fs"
Cohesion: 0.08
Nodes (24): verify(), visit(), all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies (+16 more)

### Community 10 - "hook.ts"
Cohesion: 0.16
Nodes (21): claude, codex, cursor, desktop, grok, launcher(), terminal(), terminalBaseline() (+13 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `hook.ts` to `agents/connection.ts`, `request.ts`, `cli.ts`, `bind.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `request.ts`, `cli.ts`, `agents/connection.ts`, `ref_node_fs`, `hook.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11330049261083744 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `hook.ts` to `request.ts`, `cli.ts`, `bind.ts`, `access.ts`, `agents/connection.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11470985155195682 - nodes in this community are weakly interconnected._