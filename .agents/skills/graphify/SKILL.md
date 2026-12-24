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

## Publishing and previews

GitHub is the only automatic publisher. After mapped changes reach main,
the refresh workflow publishes the six shared files in a checked map-only
PR. A local map can lag branch edits. Check the source directly.

Keep validation hooks enabled. Leave Graphify rebuild hooks uninstalled.
The [shared graph guide](https://docs.graphify.com/cookbooks/shared-team-graph)
explains why background rebuilds leave pending changes. Here the checked
workflow also publishes HTML, so do not stage local previews.

Run `node --test tests/unit/tooling/graphify-policy.test.ts` in each checkout to detect local
rebuild hooks. If found, review the marked Graphify blocks in the reported hook files
and remove only those blocks. Preserve other hooks and the merge driver.
The bundled uninstaller also removes the driver and its attribute.

For a new clone, use Python with graphifyy 0.9.105 installed to register
the driver separately. Verify the interpreter before configuring Git.

```sh
python3 -m graphify --version
git config --local merge.graphify.name 'Graphify graph union'
git config --local merge.graphify.driver "\"$(python3 -c 'import sys; print(sys.executable)')\" -m graphify merge-driver %O %A %B"
```

For an optional preview, run these commands only in a disposable checkout
of the desired revision. Keep caches, the manifest and query memory local.

```sh
PYTHONHASHSEED=0 GRAPHIFY_MAX_WORKERS=1 graphify extract . --code-only --force
PYTHONHASHSEED=0 graphify update .
```

The workflow publishes only `graph.json`, `graph.html`, `GRAPH_REPORT.md`,
`.graphify_analysis.json`, `.graphify_labels.json` and its `.sig`.
Dated backups stay local. Keep `graphify-out/memory/` empty. Optional query
outcomes belong in ignored `graphify-out/local-memory/` via `--memory-dir`.
