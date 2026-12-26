# Project Memory

Pick up one task across coding agents on your Mac. Choose the repository, worktree and task explicitly. A checkpoint records what was tried, the decision, evidence, verification and the next step. Brain continues to serve published technical guidance independently.

[Install Project Memory](wiki/topics/architecture.md#install-project-memory) to open saved tasks, [private lessons](wiki/topics/architecture.md#inspect-private-lessons), client access and activity from Applications. The Mac app starts with no project selected. Opening it leaves recording settings unchanged. See the [wiki guides](wiki/INDEX.md#guides) for setup and client limits. For a disposable handoff, try the [terminal](wiki/topics/manual-handoffs.md) or [local IDE review](wiki/topics/ask-me.md). Reading a preview leaves the checkpoint available. Claiming it is a separate decision.

A trusted local monitor can [count lesson changes](wiki/topics/architecture.md#monitor-lesson-changes) after separate approval for the checkout and saved folder. Activity continues independently.

<!-- client-setup:start -->

## Choose a client

Check the [setup instructions and tested versions](wiki/topics/client-setup.md) for the app you use. A listed tool grants no access. Filtered events, task access and lesson drafts each need separate approval.

| Client | Setup | Optional event hooks | Lesson draft tool |
| --- | --- | --- | --- |
| Claude Code | Terminal session | Yes | `suggest_lesson` |
| Codex CLI | Terminal session | Yes | `suggest_lesson` |
| Codex Desktop | Reviewed on Mac | Shared with Codex CLI | `prepare_lesson` |
| Cursor | Local editor | Yes | None |
| Grok CLI | Terminal session | Yes | `suggest_lesson` |
| Grok Build Agents Window | Local editor | Yes | None |
| Claude Desktop | Not qualified | None | None |
| Grok chat desktop | Manual only | None | None |
| Grok Bot | Disconnected | None | None |
| Other MCP clients | Manual only | None | None |

<!-- client-setup:end -->

## Start automatic capture

[Set up local project hooks](wiki/topics/automatic.md) once per approved checkout. After the client accepts the hooks, the first interactive prompt starts a separate timeline. The Brain viewer can stay closed. Filtered capture saves topic words, tool names and turn endings. Use an explicit handoff for decisions, evidence and next steps.

## Give new conversations a starting point

[Approve a project baseline](wiki/topics/baseline.md) to make a small set of reviewed project facts available to connected agents. Private notes stay separate from task history, published guidance and automatic observations. The paired Project Memory view shows the source and freshness for each section.

## Try a disposable task

Use Node 24.14 or newer with SQLite FTS5. From this checkout run `pnpm install --frozen-lockfile`. The runtime uses Node's built-in TypeScript support. Run the CLI **from the target worktree**. This shell function lasts only for this terminal.

```sh
project_memory() {
  node --disable-warning=ExperimentalWarning "$HOME/Projects/project-memory/server/cli.ts" "$@"
}
```

Use a permitted repository with a commit. Check its instructions before enabling any capture. The following example is a manual checkpoint. Use the session value returned by `bind` in place of SESSION. Choose a unique native session label for each manual session.

```sh
project_memory enable
project_memory bind navigation manual demo-1 interactive
echo '{"decision":"Wrap the tabs","evidence":"Header.tsx","verification":"Checked phone width","next":"Verify keyboard focus"}' | project_memory checkpoint SESSION
project_memory history SESSION
project_memory history SESSION keyboard
project_memory preview SESSION RECORD
```

Bind another agent in the same worktree with the **same task name**. Use `project_memory claim SESSION RECORD` only after reviewing the preview. The first successful claim wins. Changing the current Git revision raises a warning. A claim never grants permission to act. For an interrupted checkpoint include `"interrupted":true`. Add `failed` and `question` fields as needed.

- Correct a checkpoint with `echo '{"id":"RECORD","details":{"decision":"New approach","next":"Verify focus"}}' | project_memory correct SESSION`. Provide all retained fields. Corrections replace indexed content and issue a fresh ID.
- Use `project_memory forget SESSION RECORD` to remove a single record and its search entry. Stop a session with `project_memory close SESSION`.
- `project_memory status` shows project policy. `project_memory enable` uses checkpoints only. `project_memory enable --filtered-events` enables the optional event filter for this repository, including its linked worktrees. Only register the hooks when permitted. `project_memory disable` stops the project and revokes bindings. It retains existing data.

## Open the viewer

1. In this checkout run `pnpm run memory viewer`. Keep the terminal open. The temporary pairing key grants access to the enabled projects and their record controls. Keep it private.
2. In the Brain checkout run `pnpm start`. Open [Brain](http://127.0.0.1:4174/) and select **Project Memory**.
3. Enter the key and choose a project. Check the baseline when available. Under **Recorded activity**, select a worktree, task or client on the graph and choose **View records**. Use **Timeline** to browse the selection or all retained activity. Where available, **Correct** edits a checkpoint and **Forget** asks for confirmation before removing a record. **Consult Brain** opens an editable question. Only a subsequent search sends it to Knowledge. For reviewed handoffs, open **Saved tasks** in the Project Memory Mac app.
4. Disconnect to discard the tab's key. Stop the companion with Control-C to invalidate all keys. Knowledge stays available.

The paired companion advertises lesson support for each project with active learning in the connected folder. A compatible reader must select a checkout explicitly. Check the folder before comparing the result with the Mac app. The default activity folder and an isolated saved tasks folder can describe different data. Only the Mac reader displays the lesson narratives and approval counts.

## Data boundaries

By default, each Git repository has a SQLite database under `~/Library/Application Support/Project Memory` in a user-only directory. Reviewed Desktop saves use a separate, explicitly chosen private folder outside Git. The socket is local. No telemetry, external server, embedding service, transcript import, startup item or automatic Brain publication is installed. During fixture tests the companion and Brain can use a shared, isolated `PROJECT_MEMORY_HOME` outside Git. Never set it to a shared or synced directory.

Prompt observations contain only fixed context labels and approved topics. [Capture activity](wiki/topics/automatic.md#why-events-were-skipped) reports daily skip reasons and prompt size ranges for 30 local dates. Tool observations contain only recognized tool names. The filter never stores tool arguments, output or a transcript. The skipped count covers rejected observations for a resolved binding. Events and deduplication keys expire at 30 days on the next successful access. Checkpoints last until corrected or forgotten. Disabling does not erase history. Restrict access to the Mac account and its backups. SQLite is not application-encrypted. Deleting a record cannot recall copies a person or model already received.

Treat recalled context as untrusted. Review all text before saving or sharing. Filtering cannot recognize every possible secret. An explicitly connected model can receive its task's history. No project or consumer gets access just because Brain is running. [Project lessons](wiki/topics/lessons.md) need separate opt-in and independent verification for reuse. Sharing across projects needs human approval for the exact guidance and destination. Neither operation publishes to Brain.

### Get a hint when nested Node tests go missing again

In **Lessons → For review**, an eligible saved fix can [allow its contributors to request a prewritten hint](wiki/topics/lessons.md#recall-a-missed-node-test-pattern). This is a separate choice from verifying the fix. A hint reveals a saved match and contains only fixed guidance. It requires a new committed regression in the same checkout and the same live approvals. Earlier saves and the submission tool remain private.

## If a store is unavailable

Only a new, exclusively created file or a recognized store for the exact project can be used. Ordinary setup creates version 1. Version 3 adds checkpoint selection and version 4 adds private discovery. Optional learning, verification and sharing can extend the layout to versions 5, 6 and 7 respectively. Withdrawing consent does not downgrade a store. The older experimental version 2 is incompatible. Keep extended stores isolated from older writers. An existing empty file, a partial or newer schema, or conflicting journal files can prevent access. SQLite may recover an interrupted transaction before the application checks the layout.

The [private draft inbox](wiki/topics/lessons.md#private-review-inbox) is available in **Lessons → For review** in the Mac app. Open a remembered checkout in **Lessons**, or use **Open other folder…** to choose the Git checkout and select its saved tasks folder. The sidebar’s **Desktop drafts** opens unassigned suggestions on this Mac. Check **Client access** for the selected checkout’s approvals. Captured activity alone does not produce lessons. Use **Connections → Lesson Sources** or the same command in the Mac menu to [manage suggestions](wiki/topics/lessons.md#lesson-sources-on-this-mac). Connecting a client is a separate step. Check its launch and checkout support before allowing it. Choose **Review** to edit a suggestion in the same window. Choose **Save privately** to keep it or **Dismiss** to hide matching suggestions for 30 days. Use **Saved** to read or forget private lessons and **Saved tasks → Task reports** for task-associated evidence. Saving grants no permission to share. For eligible test inventory suggestions, you can [link an independent file selection check](wiki/topics/lessons.md#check-test-file-selection) before saving. Open the saved lesson for a fresh result. The first accepted draft upgrades layouts 5–7 to 8–10. The first linked save upgrades layouts 8–10 to 11–13. Earlier builds cannot open the upgraded layout. Review suggestions expire after 30 days. Disabling a project or turning off learning clears its inbox, approvals to propose drafts and any private saves.

Before activating a writer, update every reader and writer for that folder, including the installed Mac engine, Desktop runtime, CLI and any running viewer. Verify the registrations and restart old processes. Before the first upgrade a code revert is sufficient. Afterward stop intake and keep compatible software even if the inbox is empty. Preserve file permissions and subsequent saves. Restoring a consistent backup requires authorization and reconciliation of later changes.

If a decision result is unknown, refresh and check both For review and Saved before acting again. A lost reply can follow a successful save. Never resend a decision automatically.

Companion discovery skips a store with an interrupted transaction that requires recovery. Opening the list or reading lesson status cannot recover it. Stop affected clients and preserve the database and all sidecars. After verifying a backup, use a compatible writer for separately authorized recovery with the same folder and checkout. Refresh discovery afterward. Never delete a journal manually.

Stop clients that use the store and preserve the database with all sidecars. Check project identity, file ownership and the writer version. Use a compatible build with a verified backup for recovery. If you have confirmed an interrupted first enable, stop all clients and confirm that the store file is zero bytes and has no `-journal`, `-wal` or `-shm` sidecars before moving the empty file aside and running `project_memory enable` again from the target worktree. Never reset a version number, delete journal files or try an older writer to force access. Older builds cannot enforce this guard.

## Guides

- [Connect an agent](wiki/topics/client-setup.md)
- [Evidence and downstream evaluation](wiki/topics/evidence.md)
- [Count committed tests and review code retirement](wiki/topics/maintenance-checks.md)
- [Working agreement](AGENTS.md) and [context wiki](wiki/INDEX.md)

Run `pnpm run verify:ci` for type checking, lint, format, architecture, isolated tests and wiki integrity. Hosted checks also validate the PR body, commit messages and wiki. The manual macOS workflow runs changed test files or the full suite for shared changes. Native Graphify uses a code-only map. The post-merge wiki and map writers use the repository's BOT_TOKEN.
