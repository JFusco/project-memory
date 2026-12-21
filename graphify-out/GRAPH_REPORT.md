# Graph Report - project-memory  (2026-12-21)

## Corpus Check
- 149 files · ~33,481 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 651 nodes · 2372 edges · 19 communities (18 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 62 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `88ffb749`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- validate.ts
- identity
- agents/connection.ts
- access.ts
- dashboard.ts
- publish-refresh.cjs
- identity.ts
- save-request.ts
- sharing/review.ts
- Panel
- validate_pr_body.cjs
- build-review.sh
- mcp/serve.ts
- pilot.ts
- ref_node_fs
- correlation.ts
- hook.ts
- save-proposal.ts
- resume-request.ts

## God Nodes (most connected - your core abstractions)
1. `identity()` - 64 edges
2. `Store` - 49 edges
3. `access()` - 38 edges
4. `policy()` - 36 edges
5. `digest()` - 31 edges
6. `Identity` - 29 edges
7. `run()` - 28 edges
8. `fields()` - 26 edges
9. `localReview()` - 24 edges
10. `connect()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `publish()` --indirect_call--> `title()`  [INFERRED]
  scripts/graphify/publish-refresh.cjs → server/privacy/title.ts
- `run()` --indirect_call--> `macPanel()`  [INFERRED]
  server/cli.ts → server/agents/ask/mac.ts
- `desktopReview()` --indirect_call--> `reviewPanel()`  [INFERRED]
  server/agents/codex/desktop-resume.ts → server/agents/ask/mac.ts
- `request()` --indirect_call--> `source()`  [INFERRED]
  server/agents/codex/pilot.ts → server/lessons/source.ts
- `request()` --indirect_call--> `close()`  [INFERRED]
  server/agents/codex/resume-request.ts → server/agents/codex/save-request.ts

## Import Cycles
- None detected.

## Communities (19 total, 1 thin omitted)

### Community 0 - "validate.ts"
Cohesion: 0.06
Nodes (73): lessonCall(), run(), attemptKey(), recordCandidate(), skipped, compare(), Field, Guidance (+65 more)

### Community 1 - "identity"
Cohesion: 0.10
Nodes (51): desktopReview(), args, autoSettings(), baselineConfig(), configuration(), file, settings(), launcher() (+43 more)

### Community 2 - "agents/connection.ts"
Cohesion: 0.08
Nodes (66): Approval, connect(), check(), disconnect(), verifySource(), ended(), inspect(), owners (+58 more)

### Community 3 - "access.ts"
Cohesion: 0.22
Nodes (27): record(), checkpoint(), details(), correct(), claim(), current(), resume(), save() (+19 more)

### Community 4 - "dashboard.ts"
Cohesion: 0.07
Nodes (48): normalize(), countActivity(), lengthBand(), context(), cues, observe(), bands, collector (+40 more)

### Community 5 - "publish-refresh.cjs"
Cohesion: 0.06
Nodes (33): all, changes, sha, detailHtml(), { readFileSync, writeFileSync }, replaceOnce(), writeDetailHtml(), createDetailIndex() (+25 more)

### Community 6 - "identity.ts"
Cohesion: 0.10
Nodes (30): demo, choice(), macPanel(), reviewPanel(), windowPath, ask(), Panel, Show (+22 more)

### Community 7 - "save-request.ts"
Cohesion: 0.19
Nodes (14): address(), saveProposal(), Address, Attempt, Frame, reply(), saveRequest(), abort() (+6 more)

### Community 8 - "sharing/review.ts"
Cohesion: 0.19
Nodes (19): recordProof(), Card, Project, approveShare(), decision(), invalidate(), revokeShare(), catalog() (+11 more)

### Community 9 - "Panel"
Cohesion: 0.19
Nodes (5): AppKit, Panel, reviewText(), show(), render()

### Community 10 - "validate_pr_body.cjs"
Cohesion: 0.39
Nodes (8): fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections(), validatePullRequestBody(), withoutComments()

### Community 12 - "mcp/serve.ts"
Cohesion: 0.23
Nodes (11): desktopSignal(), signal, learningInstructions, learningTools, lessonMessage(), respond(), chatTools, discoveryTools (+3 more)

### Community 13 - "pilot.ts"
Cohesion: 0.20
Nodes (11): desktopPilot(), advance(), finish(), hostTurn(), request(), Launch, Peer, Verify (+3 more)

### Community 14 - "ref_node_fs"
Cohesion: 0.08
Nodes (27): verify(), visit(), skill, cli, cwd, env, home, render (+19 more)

### Community 15 - "correlation.ts"
Cohesion: 0.29
Nodes (11): automated(), correlate(), Correlation, delegated(), missingEvidence, report(), sameChat(), sameCheckout() (+3 more)

### Community 16 - "hook.ts"
Cohesion: 0.27
Nodes (5): claude, codex, cursor, desktop, grok

### Community 17 - "save-proposal.ts"
Cohesion: 0.20
Nodes (9): destination, flat, grouped, note, properties, replacement, saveTools, text (+1 more)

### Community 18 - "resume-request.ts"
Cohesion: 0.36
Nodes (7): validTurn(), Frame, inputSchema, resumeRequest(), fresh(), request(), Selection

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `identity()` connect `identity` to `validate.ts`, `agents/connection.ts`, `access.ts`, `dashboard.ts`, `identity.ts`, `save-request.ts`, `pilot.ts`, `correlation.ts`, `hook.ts`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Should `validate.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.060526315789473685 - nodes in this community are weakly interconnected._
- **Why does `access()` connect `identity` to `validate.ts`, `agents/connection.ts`, `access.ts`, `dashboard.ts`, `sharing/review.ts`, `ref_node_fs`, `hook.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `identity` be split into smaller, more focused modules?**
  _Cohesion score 0.09950248756218906 - nodes in this community are weakly interconnected._
- **Why does `Store` connect `access.ts` to `validate.ts`, `identity`, `agents/connection.ts`, `dashboard.ts`, `sharing/review.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `agents/connection.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07768744354110207 - nodes in this community are weakly interconnected._
- **Should `dashboard.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06946386946386947 - nodes in this community are weakly interconnected._