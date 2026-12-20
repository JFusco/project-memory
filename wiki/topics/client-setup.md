# Connect a single interactive session

For filtered observation only, use [automatic capture](automatic.md). The following procedure adds explicit task access for one interactive session.

Enable only projects whose rules allow the selected mode. Never register globally. Do not configure automated jobs, reviewers, subagents or an ambiguous project. Use the manual checkpoint path when the host cannot provide a stable ID or a configuration isolated to the intended session.

From the worktree, use the shell function in the [README](../../README.md). Replace NATIVE with the actual host's session ID or conversation ID. The returned SESSION belongs to one worktree, task and agent. Treat it as a private capability. Never commit the generated configuration.

```sh
project_memory bind navigation claude NATIVE interactive
project_memory config SESSION
```

The configuration prints an MCP stdio command and arguments and a separate hook settings object. Supply the MCP entry to the selected local client for this binding. Keep the working directory within the selected worktree. Omit the hook settings unless filtered events are permitted. Preserve other host settings. Revoke the binding with `project_memory close SESSION` and remove the client entry when done. Installing the companion alone changes no host settings.

| Client | Binding and host format | Verification boundary |
| --- | --- | --- |
| Claude Code | `claude` with [session hooks](https://code.claude.com/docs/en/hooks). Use the MCP server entry and nested settings hooks. | Live synthetic MCP handoff and automatic capture in the terminal. |
| Codex CLI | `codex` with [session hooks](https://developers.openai.com/codex/hooks/). Put the printed command and args under `mcp_servers.project_memory` in session-specific TOML. | Live synthetic MCP handoff and automatic capture in the CLI. |
| Codex Desktop | A trusted test host must verify the Desktop connection and provider separately. The CLI grant cannot authorize Desktop. | Supervised handoff and lesson trials in disposable projects. No Desktop enrollment through `bind`. |
| Cursor | `cursor`, single workspace, conversation ID, JSON MCP and version 1 hooks. | Live editor capture. Use the Grok terminal adapter when the cursor-agent command reports unified Grok Build. |
| Grok terminal | `grok`, session ID and [terminal hooks](https://docs.grok.com/build/features/hooks). Supply the stdio command and arguments to the selected local MCP configuration. | Live synthetic handoff and automatic terminal capture. |
| Grok Build Agents Window | `grok-build` with [desktop events](https://docs.grok.com/build/agents-window/hooks). Use one workspace and the conversation ID. | Live capture in a local Agents Window. The shared editor hook selects this adapter for the local Agents Window layout. |
| Grok chat desktop | Use the manual preview below where permitted. Its [connector](https://docs.grok.com/grok/connectors) requires a public endpoint. | No direct integration or tunnel. |
| Grok Bot | Leave disconnected. | No connector, hook, or automatic transfer. |

After explicitly registering a session, use the MCP tools `history`, `preview`, `checkpoint` and `claim`. Only request a claim for the exact ID you reviewed. No agent tool can enable projects, change policy, correct records or forget them. An interactive binding is a user assertion. Never reuse a shared configuration across other conversations.

## Choose a handoff path

For a supervised synthetic pilot in Cursor or Grok Build, use the [local review skill](ask-me.md). Run `/project-memory` to choose a task and review what to share. Use `/project-memory save` to review the proposed replacement. Automatic handoffs remain off on shared connections, even with a fixed model. The [manual terminal](manual-handoffs.md) is another option.

The [first-message](first-message.md) and [lesson](lesson-instructions.md) instructions describe separately approved host capabilities. Supervised tests used synthetic data in Claude Code, Codex CLI, Codex Desktop and Grok CLI. Project opt-in and an independent verifier are required before a report can become reusable guidance. The ordinary binding above cannot offer these tools.

## Manual transfer

Open a handoff preview or use `project_memory preview SESSION RECORD`. Read the decision, verification, next step and any source-change warning. Copy only the fields allowed by the project into the destination after checking them. Omit local identifiers, paths and private details. Nothing is sent or put on the clipboard automatically. If external transfer is prohibited, keep the preview on this Mac.

## Internal connection checks

The internal launcher interface reserves one unbound connection for an approved primary chat. A [shared first-message rule](first-message.md) describes when the working agent should request authorized titles and choose work. The [private operations](task-discovery.md) require a separate local grant. They have no enrollment command or installed host adapter. A trusted launcher must independently establish the chat, provider, client, exact checkout and exclusive ownership of the child process and its pipes. If a host shares a process between chats or cannot establish those facts, leave this route off. A saved configuration or client-supplied assertion cannot establish ownership.

The reservation starts without a task and cannot serve as a manual session key. The launcher rechecks its approval and the active reservation on use. Pipe closure ends access and process exit retires the reservation. When cleanup fails, an approved replacement needs the original process handle with observed exit and an exact match to the abandoned reservation. Losing that evidence leaves the reservation unavailable. A replacement transport cannot restore automatic access under a reused identifier. Use a fresh approved chat.

The existing explicit MCP configuration still requires manual isolation and revocation. These internal checks have only been exercised with synthetic approval and disposable child processes.

## Desktop title replies

Cursor and the Grok Build Agents Window can share a server across chats. A process ID, request ID or progress token cannot identify the recipient. Keep that server separate from the private connection. The internal `desktopSignal` responder offers only argument-free `list_tasks` and always returns an incomplete result. It has no store or session. Leave the chat unbound if this is the only response.

A trusted launcher with a separate, exclusive connection per chat may deliver the authorized title offer through the [desktop result hook](https://docs.grok.com/build/agents-window/hooks#posttooluse). It must first verify the primary, client, checkout, actual provider and the exact invocation and private return channel independently. The optional desktop proof must reference the current authenticated event object. Never construct approval from hook fields. A model selection alone cannot verify the serving provider. Keep access off for automatic routing, shared return channels or uncertain worker ownership.

[Router](https://docs.grok.com/build/agents-window/cursor-router) may change the model between requests. The two desktop adapters reject `auto`, `auto-smart`, `router`, `default`, `headless` and `unknown` as model or provider identifiers. The `headless` label describes an execution mode. It cannot establish who receives a title. A grant using one of these provider values cannot be created or used. Withdraw any older matching grants before rolling back this guard. Grant a verified fixed provider separately.

Forward only this invocation's `beforeMCPExecution`, `afterMCPExecution` and `postToolUse` in order. The first two establish the server match. The last can return a replacement to that same invocation only. A mismatch, missing proof, duplicate or 30-second timeout ends the attempt. Treat an exception or missing replacement as unavailable. Discard any undelivered result and close the private connection.

This route provides no selection, note body or save operation. Never send a choice, receipt or update through the shared server. No launcher, hooks, grants or client configuration are installed. To roll back, stop forwarding callbacks, withdraw any test grants and close the private connections. The manual workflow is unchanged.
