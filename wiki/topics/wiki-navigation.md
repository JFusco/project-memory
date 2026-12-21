---
slug: wiki-navigation
---
# Wiki navigation

The context wiki records the project’s decisions, rationale, and change history.

## Markdown navigation and Obsidian

The repository retired the standalone wiki viewer and generated relationship summaries. Agent navigation derives its reading itinerary directly from authored Markdown. Wiki integrity validates the live relationship model; links to retired summaries must be migrated to the relevant authored pages. The personal Obsidian reader mirrors the context wiki from committed project history. Existing published knowledge and package readers retain their own sources. [Migration issue](https://github.com/JFusco/project-memory/issues/106).

Local Obsidian settings are ignored by Git. The canonical wiki PR body check uses the same authored-Markdown scope as the merge workflow, excluding retired generated output. [Follow-up issue](https://github.com/JFusco/project-memory/issues/170).

- 2026-12-21 — Use repository access for discovery, spread the scheduled sweeps and verify the outcome of a failed merge without repeating it. [Journal](../journal/2026-12-21-wiki-merge-recovery.md)

- 2026-12-21 — Read the same map PR after a failed merge. Accept a confirmed merge and defer an explicit rejection on a changed base to the next main refresh. Keep other errors visible. [Journal](../journal/2026-12-21-graphify-merge.md)
