# Context wiki

This wiki is the durable project record for decisions, executed plans, and substantive change history.

## Start here

- [Architecture and data flow](./topics/architecture.md) — trace a request from the client to storage, verification and recall.
- [Wiki mechanics](./MECHANICS.md) — authoring, plan capture, validation, and automation.
- [Plan ledger](./plans/INDEX.md) — executed-plan archives and historical audit results.
- `wiki/topics/` — durable decision and domain pages.
- `wiki/journal/` — chronological substantive-change entries.

For a direct single-topic history or rationale question, use the topic links on this page and open only the page they route to. Only for a cross-page question, run `node scripts/wiki/navigate.cjs --intent why --query "<terms>"` (or `wiring` / `impact`) and read only its byte-counted itinerary. Never bulk-load `wiki/`. If navigation returns candidates or no route, retry with exact `--from` and `--to` node IDs; if ambiguity remains, ask one focused question or use one targeted `rg`.

Open the Markdown wiki in Obsidian for personal browsing and visual exploration. Agent routes are computed directly from Markdown.

## Guides

| Goal | Start here |
| --- | --- |
| Connect one session or review what hooks collect | [Client setup and limits](./topics/client-setup.md) · [Filtered activity](./topics/automatic.md) |
| Give new chats reviewed project facts | [Project baseline](./topics/baseline.md) |
| Review and save a handoff in a disposable project | [Terminal and MCP](./topics/manual-handoffs.md) · [Cursor and Grok Build](./topics/ask-me.md) |
| Understand how an approved chat chooses a task | [First-message rule](./topics/first-message.md) · [Private title discovery](./topics/task-discovery.md) |
| Check why a lesson was saved, recalled or withheld | [Agent instructions](./topics/lesson-instructions.md) · [Lesson contracts and sharing](./topics/lessons.md) |
| Evaluate a pilot | [Evidence and evaluation](./topics/evidence.md) · [Lesson consultation and import results](./topics/lesson-experiments.md) |
| Count committed tests or retire code | [Maintenance checks](./topics/maintenance-checks.md) |

## Additional topics

- [Private task memory](./topics/private-memory.md)
- [Wiki navigation](./topics/wiki-navigation.md)
