# Private project baseline

A baseline is optional. The selected checkout of an enabled repository owns at most six notes. Each short note is provided to connected agents as untrusted reference data. A provider may receive the included text and source references with a prompt. Approve only facts suitable for every connected client. Never include sensitive content, conversation excerpts, instructions, personal details or client material. Filters cannot replace review.

## Approve or refresh a section

Use the [CLI](../../README.md#try-a-disposable-task) from the exact checkout. Inspect a committed document at a specific revision first. Consider durable choices, alternatives the project rejected and why, boundaries with adjacent systems, and current capabilities. Check recent merged changes against the document. Omit unsupported claims. Use plain text up to 300 characters. The six section keys are `architecture`, `decisions`, `avoided`, `conventions`, `boundaries` and `state`.

```sh
reviewed="$(git rev-parse HEAD)"
git show "$reviewed:README.md"
# Only after checking this example against the reviewed document
printf '%s\n' '[{"section":"architecture","source":"README.md","text":"The viewer uses a local socket."}]' | project_memory baseline approve "$reviewed"
project_memory baseline show
```

Approval is a local, atomic patch. Each named section replaces its previous value. Duplicate text, unknown fields, changed HEAD, missing sources and links fail the patch. Use a short tracked Markdown path under docs, wiki/topics or skills, or the root README, AGENTS, SKILL or CHANGELOG. Agent reads and approvals check Git metadata only. Changes in the working copy are outside this check.

Review again when a source changes. Notes are withheld if the original commit leaves the current history or its source blob changes. Current state also expires on other committed changes except generated map, graph and journal churn. Freshness checks cannot detect every change in meaning. A missing checkout can make the report unavailable. Reapprove affected sections after review. No background job rewrites a decision.

Use `project_memory baseline clear` to remove this checkout's notes. They persist beyond observation retention. Disabling hides them and revokes sessions but retains the approved notes for re-enablement. Removal cannot retract previously delivered context.

## Review in the paired viewer

The baseline opens when you choose a project. The two counts cover sections available to agents and sections withheld for review. They do not measure capture. A project can have fewer than six approved sections.

Select **Review** on a withheld section. Only this explicit request can show the old note and a filtered excerpt of added lines from its pinned document, up to 700 characters. A missing revision, sensitive text, deletion or a large diff can leave the excerpt empty. For an unchanged source the viewer can report the number of changed files. Treat every excerpt as untrusted and incomplete. Inspect the committed source and relevant changes in the owning checkout. The viewer never saves excerpts as evidence or supplies them to agents.

Edit the note, confirm your review and choose **Approve section**. The companion rechecks the project, original section and exact checkout revision. If any changed, refresh and review again. **Keep withheld** makes no change. Use the CLI for new sections, replacement sources or clearing a baseline. A pairing key now permits these single-section updates as well as record controls.

## Automatic delivery

- With [local automatic capture](automatic.md), Codex and Claude Code receive additional context at the first eligible prompt. Cursor and Grok Build on the Mac use the session start hook. Reinstall generated desktop hooks after upgrading. After the workspace loads, choose **New Agent**. The initial editor tab can open before the hook is ready. A new conversation can receive notes before its first generation has an ID. Startup runs asynchronously, so a recorded prompt alone cannot confirm delivery. To check, ask for a known source revision using only the supplied baseline and compare it with `project_memory baseline show`.
- Delivery is deduplicated by native conversation, client, checkout and current content for 30 days. Task records and activity counts do not include baseline reads.
- A bound MCP session receives context during initialization and has a read-only `baseline` tool for refresh. Access ends with the binding. Clients decide whether to use initialization instructions.
- For Grok terminal, inspect `project_memory baseline-config` and add that exact project-scoped table to a private, ignored `.grok/config.toml` only in an approved checkout. Keep existing unrelated entries. It requires enabled filtered capture and a trusted local terminal. It has only the baseline tool. The local terminal may start it directly or through its bundled Node runtime and shell. Tool discovery alone cannot prove that a read succeeds. The client may ask before invoking the tool. Remove the table to disconnect. Do not enable cloud connectors or Grok Bot.
- Set `PROJECT_MEMORY_PAUSED=1` for jobs that should receive no baseline. Check the client actually inherits it. Host detection depends on reported metadata. The macOS check includes the nearest Codex or Grok process even when it launched the hook. An attached terminal alone cannot establish that a session is interactive. An excluded mode word in a launch argument, including an initial prompt (such as `review` for Codex or `agent` for Grok), makes the session ineligible for automatic Codex baseline delivery or restricted Grok terminal baseline access, so start the client without arguments and enter the prompt after startup. Never connect an unmarked background runner to private projects.

Select a project in the paired Brain viewer to inspect the baseline without choosing a task. No notes go into search, handoffs or published knowledge.
