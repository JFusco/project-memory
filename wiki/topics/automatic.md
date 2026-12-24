# Capture in approved projects

On a Mac with local project hooks installed, start a normal interactive chat. The first prompt starts a private timeline. Opening a folder without sending a prompt adds nothing. The Brain viewer can be closed. Each hook runs briefly and exits.

Prompt summaries contain recognized topic words. Tool records retain the tool name only. A stop event marks the end of a turn. Some prompts and tools yield no summary. The viewer groups these records by worktree and conversation under `auto-<agent>-<short hash>`. The suffix comes from the worktree, host and conversation identity. Events expire after 30 days on the next successful access.

Use [an explicit task binding](client-setup.md#connect-a-single-interactive-session) to save decisions, share a named task or resume a checkpoint through MCP. Automatic capture grants no MCP access, never claims work, and yields to an explicit binding. An explicit binding, even after closure, keeps that native conversation out of automatic capture. Use a fresh conversation to return to automatic capture.

## Why events were skipped

Choose a worktree and task in Project Memory. **Skipped events** shows lifetime totals, including earlier counts with no known reason. **Capture activity** shows the last 30 local calendar days from collectors that support daily counts. Select **Refresh** after sending a prompt. Timeline filters do not change these counts.

Collector v2 checks the entire prompt up to 16,000 UTF-16 units before extracting topics. Longer prompts skip the summary, even if their opening is useful. A privacy match anywhere in a supported prompt rejects the whole summary. Tool and stop events can still be captured. A prompt can also be empty, have no recognized topic or contain invalid event details. Unsupported tools count separately.

Summaries keep at most 12 fixed words. For longer prompts the collector samples distinct topics in order from beginning to end. Recognized cues can add the labels intent, decision, constraint and next step. They only signal a mention and cannot establish a decision, obligation or permission. The collector never copies free-form phrases, tool arguments or outputs.

Daily counters group saved prompts and skipped attempts by session, local date and collector policy version. Only prompts with a supplied string contribute to the four length ranges. No rejected text, exact lengths, tool names or individual timestamps enter diagnostics. A retried skip can count twice. Saved duplicates and out-of-policy events add nothing. Forgetting a record does not subtract an aggregate count. Daily counters age out on access. Lifetime skip totals remain. Earlier collectors cannot supply daily counts retroactively.

To keep a specific decision, use an explicit checkpoint in a bound session. Review it first and leave out secrets. The automatic summary cannot recreate a conversation.

## One-time setup per checkout

1. Check the project rules and choose a trusted, stable copy of the companion outside the project being opened. The hooks execute that copy as your Mac account. Review its code and keep its Node executable and path stable. Use the README shell function from the target Git worktree with the companion path set to that copy.
2. Run `project_memory enable --filtered-events` only for an approved repository. The policy applies to the repository. Each generated hook is also restricted to the exact worktree where it was generated.
3. Run the applicable command below. Add its JSON to the corresponding **local project** file. Keep unrelated entries. Register a shared file only once. Leave files private and untracked, using exact entries in the local Git exclude file as needed. Never replace a tracked settings file, copy generated hooks between checkouts, install them globally or register an MCP session key here.
4. Reopen the project and accept the client's hook review only for the commands you installed. In Codex CLI use `/hooks`. In the desktop app use **Settings → Hooks**. A change to the command can require fresh approval.
5. Start a chat and ask it to verify a header or read an ordinary project file. Open the paired viewer and check the matching project timeline. `project_memory status` reports the policy only. It cannot prove a host delivered events.

| Opened with | Command | File |
| --- | --- | --- |
| Codex | `project_memory auto-settings codex` | `.codex/hooks.json` |
| Claude Code | `project_memory auto-settings claude` | `.claude/settings.local.json` |
| Grok terminal, including the unified cursor-agent command | `project_memory auto-settings grok` | `.grok/hooks/project-memory.json` |
| Cursor editor and Grok Build Agents Window on This Mac | `project_memory auto-settings cursor` | `.cursor/hooks.json` |

Use `project_memory enable` to return to checkpoints only or `project_memory disable` to stop capture and revoke bindings. Both retain existing data. To uninstall, remove only the corresponding command entries and any local exclude lines you added. Remove a private runtime copy only after its last hook is gone.

## Optional Desktop draft reminder

Use this only for a checkout with [Desktop drafts](./lessons.md#codex-desktop-drafts) already approved. The ordinary activity commands stay unchanged. The reminder adds a short instruction to the current turn after an eligible edit. It cannot submit a draft, determine whether a test passed or start another turn.

1. Confirm that saved tasks, learning and filtered activity use one known private folder outside the default location. Choose the reviewed companion and its stable Node executable. Keep the previous companion and hooks for rollback. Leave separate or uncertain destinations on the ordinary setup.
2. From the selected checkout run `project_memory auto-settings codex --draft-reminder` with `PROJECT_MEMORY_HOME` set for that command to the absolute physical folder. Missing or incompatible storage, disabled activity and unsupported arguments fail without a configuration. The command checks the activity policy. It cannot confirm that the Mac app selected this same folder.
3. Review all three commands. Each carries that folder locally so that Desktop does not depend on Terminal settings. This routes **both Codex Desktop and CLI activity** in this checkout to that folder. Earlier activity stays where it was. Only the Desktop reminder uses the extra marker and only the `PostToolUse` command requests workspace roots.
4. Keep the generated paths private. Replace just the three corresponding Project Memory entries in the untracked local `.codex/hooks.json`. Preserve unrelated hooks. Follow the [project instruction](./lessons.md#codex-desktop-drafts). Reopen the client and review the changed definitions before trusting them. No trust change is automatic.

The [observer](../../server/agents/hook.ts) requires an active automatic session, a recorded `apply_patch` edit, an eligible Desktop host, one matching checkout and a turn ID. Missing or empty roots can still allow activity with a matching working directory. They suppress the reminder. Multiple or mismatched roots stop ambiguous activity too. Other editing tools may miss the reminder. The signed tool independently checks the sender and enrollment.

Restore the previous three definitions and remove the optional project instruction to turn the reminder off. Review the restored commands. Leave drafts, approvals and learning settings alone.

## Limits

Host signals and event metadata help exclude background runs, reviewers, subagents and ambiguous workspaces. They depend on what each client reports. An unmarked interactive-looking job may be indistinguishable from a person. Set `PROJECT_MEMORY_PAUSED=1` in the environment inherited by hooks for jobs that should never collect. Do not configure clients that run unmarked automation. Missing trust, unsupported host versions and unresolved project identity can result in no events. Hosts can combine tool calls or repeat events. Use project evidence for an audit.

Use Claude Code in a local terminal for Claude, and the local Grok Build clients for Grok. Ordinary chat clients and Grok Bot are outside this setup. Automatic observations stay out of published Brain guidance and other agents' startup context. A separately [approved baseline](baseline.md) can be supplied automatically to connected clients.

See the native [Codex hooks](https://developers.openai.com/codex/hooks/), [Claude Code hooks](https://code.claude.com/docs/en/hooks), [Grok terminal hooks](https://docs.grok.com/build/features/hooks) and [Agents Window hooks](https://docs.grok.com/build/agents-window/hooks) guides.
