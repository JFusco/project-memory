# Graph Report - project-memory  (2026-12-20)

## Corpus Check
- 85 files · ~16,532 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 330 nodes · 1187 edges · 8 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3c7aa7d4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- identity
- cli.ts
- operate.ts
- access.ts
- agents/connection.ts
- ref_node_fs
- request.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 37 edges
2. `Store` - 32 edges
3. `policy()` - 29 edges
4. `run()` - 23 edges
5. `access()` - 23 edges
6. `request()` - 22 edges
7. `clean()` - 17 edges
8. `fields()` - 17 edges
9. `digest()` - 17 edges
10. `Identity` - 17 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `check()` --indirect_call--> `verify()`  [INFERRED]
  server/agents/connection.ts → server/store/file.ts
- `run()` --indirect_call--> `terminal()`  [INFERRED]
  server/cli.ts → server/agents/grok/terminal.ts
- `run()` --indirect_call--> `disable()`  [INFERRED]
  server/cli.ts → server/projects/configure.ts
- `run()` --indirect_call--> `policy()`  [INFERRED]
  server/cli.ts → server/store/access.ts

## Import Cycles
- None detected.

## Communities (8 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "identity"
Cohesion: 0.16
Nodes (21): claude, codex, cursor, desktop, grok, launcher(), terminal(), terminalBaseline() (+13 more)

### Community 4 - "cli.ts"
Cohesion: 0.10
Nodes (26): args, autoSettings(), baselineConfig(), configuration(), file, settings(), clients, manual() (+18 more)

### Community 6 - "operate.ts"
Cohesion: 0.21
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), resumeFor() (+19 more)

### Community 7 - "access.ts"
Cohesion: 0.11
Nodes (27): countActivity(), lengthBand(), context(), cues, bands, collector, promptLimit, reasons (+19 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.12
Nodes (38): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+30 more)

### Community 9 - "ref_node_fs"
Cohesion: 0.07
Nodes (31): verify(), visit(), all, changes, sha, fs, main(), readableText() (+23 more)

### Community 10 - "request.ts"
Cohesion: 0.17
Nodes (27): approve(), evidence(), note(), Note, Section, section(), sections, owner() (+19 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `agents/connection.ts`, `request.ts`, `cli.ts`, `operate.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `identity`, `cli.ts`, `operate.ts`, `agents/connection.ts`, `ref_node_fs`, `request.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0960960960960961 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `identity` to `cli.ts`, `operate.ts`, `access.ts`, `agents/connection.ts`, `request.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `access.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11341463414634147 - nodes in this community are weakly interconnected._