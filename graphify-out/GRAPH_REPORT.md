# Graph Report - project-memory  (2026-12-19)

## Corpus Check
- 74 files · ~13,638 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 286 nodes · 953 edges · 12 communities
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `471b2bb2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Map refresh and publication
- access.ts
- identity
- Local viewer and storage safety
- cli.ts
- Pull request checks
- bind.ts
- policy
- agents/connection.ts
- terminal.ts
- hook.ts
- request.ts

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

## Communities (12 total, 0 thin omitted)

### Community 0 - "Map refresh and publication"
Cohesion: 0.10
Nodes (25): detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex(), changedPaths(), { execFileSync }, files (+17 more)

### Community 1 - "access.ts"
Cohesion: 0.31
Nodes (10): localDay(), expire(), access(), catalog(), checkCompatibility(), supportedLayouts(), ensureSkipCounts(), initialize() (+2 more)

### Community 2 - "identity"
Cohesion: 0.21
Nodes (22): terminalBaseline(), approve(), clear(), ownerGone(), baselineContext(), evidence(), note(), Note (+14 more)

### Community 3 - "Local viewer and storage safety"
Cohesion: 0.23
Nodes (10): verify(), visit(), owned(), storage(), checkSidecars(), stat(), storeFile(), verify() (+2 more)

### Community 4 - "cli.ts"
Cohesion: 0.12
Nodes (18): args, autoSettings(), baselineConfig(), configuration(), file, settings(), clients, trial() (+10 more)

### Community 5 - "Pull request checks"
Cohesion: 0.36
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 6 - "bind.ts"
Cohesion: 0.22
Nodes (22): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+14 more)

### Community 7 - "policy"
Cohesion: 0.16
Nodes (20): countActivity(), lengthBand(), context(), cues, observe(), bands, collector, promptLimit (+12 more)

### Community 8 - "agents/connection.ts"
Cohesion: 0.23
Nodes (17): Approval, connect(), check(), ended(), inspect(), owners, Peer, Verify (+9 more)

### Community 9 - "terminal.ts"
Cohesion: 0.10
Nodes (16): all, changes, sha, { execFileSync }, hasCanonicalWikiBody(), maintenanceBodies, matchesMaintenanceBody(), { readFileSync } (+8 more)

### Community 10 - "hook.ts"
Cohesion: 0.21
Nodes (8): claude, codex, cursor, desktop, grok, hook(), validWorkspace(), firstContext()

### Community 11 - "request.ts"
Cohesion: 0.23
Nodes (14): refresh(), reasons, clean(), fields(), hasCredentialAssignment(), slug(), configure(), disable() (+6 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `cli.ts`, `bind.ts`, `policy`, `agents/connection.ts`, `terminal.ts`, `hook.ts`, `request.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `run()` (e.g. with `terminal()` and `disable()`) actually correct?**
  _`run()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Map refresh and publication` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `access.ts` to `identity`, `Local viewer and storage safety`, `cli.ts`, `agents/connection.ts`, `terminal.ts`, `hook.ts`, `request.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12307692307692308 - nodes in this community are weakly interconnected._
- **Why does `policy()` connect `policy` to `access.ts`, `identity`, `cli.ts`, `bind.ts`, `agents/connection.ts`, `terminal.ts`, `request.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `terminal.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10317460317460317 - nodes in this community are weakly interconnected._