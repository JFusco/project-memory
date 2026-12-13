---
name: graphify
description: Use the shared Graphify code map to trace current source relationships in the Project Memory server and scripts, assess impact, or refresh the map after code changes. Verify exact behavior in source; rationale lives in AGENTS.md and README.md.
---

# Graphify code map

Use Graphify 0.9.105 from the repository root. The shared map is in
`graphify-out/`; `.graphifyignore` limits it to maintained `server/` and
`scripts/` code. The map is orientation, not runtime proof, and it does not
replace the design notes in `README.md` or the boundaries in `AGENTS.md`.

- For broad current-code questions, run `graphify query "<question>"`.
  Use `graphify explain "<symbol>"`, `graphify path "<from>" "<to>"`, or
  `graphify affected "<symbol>"` for focused relationships and impact.
- Follow returned file and line references into source. Confirm `INFERRED`
  and `AMBIGUOUS` relationships there. For an exact file or command question,
  inspect source directly; read `README.md` and `AGENTS.md` for rationale.
- GitHub refreshes the shared map after source merges to `main`. Use the
  **Refresh Project Memory Graphify map** workflow on `main` to retry it.
- The published Project Memory HTML shows individual nodes. Search spans the full map.
  Select a community or follow a node's neighbors to change what the canvas draws.
- For local previews, run `PYTHONHASHSEED=0 graphify update .`. Native
  post-commit and post-checkout hooks refresh local outputs in the background.
  Review output before staging.
- To rebuild without model calls, run
  `PYTHONHASHSEED=0 GRAPHIFY_MAX_WORKERS=1 graphify extract . --code-only --force`
  and then `PYTHONHASHSEED=0 graphify update .`.
- Install dependencies and keep the repository's normal Git validation hooks
  active in every checkout. In a persistent development checkout, run
  `graphify hook install` and verify with `graphify hook status`. The hooks and
  local merge driver are native Graphify integrations. Native previews skip
  linked worktrees. In a standalone disposable editor checkout, set
  `GRAPHIFY_SKIP_HOOK=1` for its Git operations to skip Graphify previews.
- Commit only `graph.json`, `graph.html`, `GRAPH_REPORT.md`,
  `.graphify_analysis.json`, `.graphify_labels.json` and its `.sig`.
  `manifest.json`, caches and dated backups stay local.
- Keep `graphify-out/memory/` empty. Optional query outcomes belong in
  ignored `graphify-out/local-memory/` via `--memory-dir`.
