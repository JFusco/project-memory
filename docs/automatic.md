# Capture in approved projects

On a Mac with local project hooks installed, start a normal interactive chat. The first prompt starts a private timeline. Opening a folder without sending a prompt adds nothing. The Brain viewer can be closed. Each hook runs briefly and exits.

Prompt summaries contain recognized topic words. Tool records retain the tool name only. A stop event marks the end of a turn. Some prompts and tools yield no summary. The viewer groups these records by worktree and conversation under `auto-<agent>-<short hash>`. The suffix comes from the worktree, host and conversation identity. Events expire after 30 days on the next successful access.

Use [an explicit task binding](agents.md#connect-a-single-interactive-session) to save decisions, share a named task or resume a checkpoint through MCP. Automatic capture grants no MCP access, never claims work, and yields to an explicit binding. An explicit binding, even after closure, keeps that native conversation out of automatic capture. Use a fresh conversation to return to automatic capture.

## Why events were skipped

Choose a worktree and task in Project Memory and expand **Skipped events**. Counts cover all sessions for that task in that worktree, independent of the current timeline search. They remain with the session total when individual events expire. An older total can include events with no recorded reason. No rejected text, tool names, arguments or timestamps are saved to explain a skip.

The companion counts prompts with no recognized topic, missing or empty prompts, prompts above 2,000 characters, privacy checks, unsupported tools and events with invalid metadata. A prompt receives one reason. Length and privacy checks run before topic extraction, so a long or sensitive prompt never produces a partial summary. Only recognized words and fixed aliases can enter the 12-word summary. Tool labels come from an exact list. A skipped attempt can be counted again if a host retries it. Events outside capture policy and deduplicated saved events do not add to the counter.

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

## Limits

Host signals and event metadata help exclude background runs, reviewers, subagents and ambiguous workspaces. They depend on what each client reports. An unmarked interactive-looking job may be indistinguishable from a person. Set `PROJECT_MEMORY_PAUSED=1` in the environment inherited by hooks for jobs that should never collect. Do not configure clients that run unmarked automation. Missing trust, unsupported host versions and unresolved project identity can result in no events. Hosts can combine tool calls or repeat events. Use project evidence for an audit.

Use Claude Code in a local terminal for Claude, and the local Grok Build clients for Grok. Ordinary chat clients and Grok Bot are outside this setup. Nothing is sent to published Brain guidance or to another agent automatically.

See the native [Codex hooks](https://developers.openai.com/codex/hooks/), [Claude Code hooks](https://code.claude.com/docs/en/hooks), [Grok terminal hooks](https://docs.grok.com/build/features/hooks) and [Agents Window hooks](https://docs.grok.com/build/agents-window/hooks) guides.
