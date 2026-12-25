# Connect a single interactive session

For filtered observation only, use [automatic capture](automatic.md). The following procedure adds explicit task access for one interactive session.

Enable only projects whose rules allow the selected mode. Never register globally. Do not configure automated jobs, reviewers, subagents or an ambiguous project. Use the manual checkpoint path when the host cannot provide a stable ID or a configuration isolated to the intended session.

From the worktree, use the shell function in the [README](../../README.md). Replace NATIVE with the actual host's session ID or conversation ID. The returned SESSION belongs to one worktree, task and agent. Treat it as a private capability. Never commit the generated configuration.

```sh
project_memory bind navigation claude NATIVE interactive
project_memory config SESSION
```

The configuration prints an MCP stdio command and arguments and a separate hook settings object. Supply the MCP entry to the selected local client for this binding. Keep the working directory within the selected worktree. Omit the hook settings unless filtered events are permitted. Preserve other host settings. Revoke the binding with `project_memory close SESSION` and remove the client entry when done. Installing the companion alone changes no host settings.

<!-- client-setup:start -->

| Client | Binding and host format | Verification boundary |
| --- | --- | --- |
| Claude Code | Bind `claude` to the session ID. Use the MCP entry and optional nested [session hooks](https://code.claude.com/docs/en/hooks). | Live synthetic handoff and capture tested in Terminal. Shared settings do not verify Claude Desktop. |
| Codex CLI | Bind `codex` to the session ID. Place the command and arguments under `mcp_servers.project_memory` in session-specific TOML. Configure [hooks](https://developers.openai.com/codex/hooks/) separately. | Live synthetic handoff and capture tested in the CLI. This grant cannot authorize Desktop. |
| Codex Desktop | Check the project and six digits before reviewing a resume or save. Approve progress and lesson drafts separately. | Supervised handoff and lesson trials used disposable projects. Desktop requires separate host and provider checks. No enrollment through `bind`. |
| Cursor | Use `cursor` with one workspace, its conversation ID, JSON MCP and optional version 1 hooks. | Live editor capture tested. Live tool discovery remains unverified. Use the Grok terminal adapter when cursor-agent reports unified Grok Build. |
| Grok CLI | Use `grok` with the session ID. Add the stdio command and arguments to local MCP settings. Configure [terminal hooks](https://docs.grok.com/build/features/hooks) separately. | Live synthetic handoff and capture tested in Terminal. Confirm a draft on the Mac when prompted. |
| Grok Build Agents Window | Use `grok-build` with one local workspace, its conversation ID and optional [desktop events](https://docs.grok.com/build/agents-window/hooks). | Live capture tested in a local Agents Window. The shared editor hook selects this window by layout. Live tool discovery remains unverified. |
| Claude Desktop | Keep the app disconnected. Review a manual preview if permitted. | Claude Code settings cannot establish a Desktop connection. |
| Grok chat desktop | Use a permitted manual preview. The [connector](https://docs.grok.com/grok/connectors) requires a public endpoint. | No direct integration or tunnel. |
| Grok Bot | Leave disconnected. | No connector, hook or automatic transfer. |
| Other MCP clients | Use the manual handoff path only where permitted. | Tool discovery cannot verify the recipient or authorize a transfer. |

## Check what each connection offers

Check the client and checkout before enabling filtered activity. These events can record a timeline. Codex hooks registered for an approved checkout also record eligible Codex Desktop activity there under the shared Codex entry. They grant no task access and cannot save a lesson.

| Client | Optional filtered events |
| --- | --- |
| Claude Code, Codex CLI, Grok CLI | `UserPromptSubmit`, `PostToolUse`, `Stop` |
| Cursor, Grok Build Agents Window | `beforeSubmitPrompt`, `postToolUse`, `stop`, `sessionStart` |

For Codex Desktop progress drafts, choose one saved handoff. On your Mac, **Send and allow drafts** sends the selected handoff once to the requesting chat and its model. The approval permits subsequent private progress drafts on that connection without granting further access to saved text. Review an update before saving it. Stop drafting when you switch tasks.

| Client | Optional progress tools |
| --- | --- |
| Codex Desktop | `prepare_progress`, `start_progress`, `draft_progress`, `stop_progress` |

Approve [lesson sources](lessons.md#lesson-sources-on-this-mac) separately. A lesson draft tool can propose a repair for review. It cannot read saved text or retain a lesson. Choose **Save privately** on the Mac to keep a reviewed lesson.

| Client | Lesson draft tool |
| --- | --- |
| Claude Code, Codex CLI, Grok CLI | `suggest_lesson` |
| Codex Desktop | `prepare_lesson` |

Keep explicit task access separate. In Codex Desktop, review the selected task on your Mac before sharing or saving a handoff. For a session bound with `project_memory bind`, restrict the MCP configuration to that session.

| Client | Explicit task tools |
| --- | --- |
| Claude Code, Codex CLI, Cursor, Grok CLI, Grok Build Agents Window | `history`, `preview`, `claim`, `checkpoint` |
| Codex Desktop | `prepare_resume`, `resume_saved`, `prepare_save`, `propose_save` |

<!-- client-setup:end -->

After explicitly registering a session, use the MCP tools `history`, `preview`, `checkpoint` and `claim`. Only request a claim for the exact ID you reviewed. No agent tool can enable projects, change policy, correct records or forget them. An interactive binding is a user assertion. Never reuse a shared configuration across other conversations.

## Test a client without a project

In **Applications → Project Memory**, open **Connections → Add client**. Search for an app or a model service. Selecting an app does not grant access. Saved access comes from the saved tasks folder. Past activity comes from the activity folder. Both can outlive a connection.

### Claude Code

Use Git and the native Claude Code installation in `~/.local/bin/claude` (2.1.353 or newer). Verified with 2.1.353. Click the command on the Claude Code page to select it. Copy it, open Terminal and run it. The [sample command](../../scripts/mac/dashboard/check-claude.command) checks both app signatures. Its [local test](../../scripts/mac/dashboard/check-claude.mjs) creates a disposable Git checkout, empty store and separate Claude configuration.

1. If prompted, check that the folder belongs to this temporary test. Its name ends in `project-memory-check-…/project`. Cancel if it differs or an unexpected setup, sign-in or policy request appears. Never enter a work prompt.
2. Run `/mcp`. Open `project_memory_baseline`. Check for **Connected** and exactly one tool, `baseline`. This verifies local communication. The [existing reader](../../server/agents/grok/terminal.ts) refuses to supply Claude with project facts. No tools for task access, recording or autosave are installed.
3. Return to the prompt with Escape. Press Control-C twice. Confirm Terminal reports that the sample was removed. If the sample changed or a process still uses it, the test keeps it and prints the location. Inspect only the sample you created. A fresh launch without the sample settings should not list that temporary connection.

**Recording stays off for this test.** A blocked command in Claude Code print mode produced both prompt submission and [command expansion](https://code.claude.com/docs/en/hooks#userpromptexpansion) with matching identifiers. This pair does not prove a person successfully issued the command in the foreground. Do not register those events to start a real pilot. **Automatic saves also stay off.** The sample has no verified private chat, task selection or permission to write. A reviewed save in a different app grants none of these.

### Codex CLI

Use Git and Codex CLI 0.177.3 or 0.180.0 installed through npm on an Apple silicon Mac. In **Connections → Add client → Codex CLI**, select the command, copy it and run it in Terminal. The [command](../../scripts/mac/dashboard/check-codex.command) checks the app and the native Codex executable. The test uses a temporary home and an empty project. It opens no chat and requests no model.

Look for **Codex CLI found the sample tool and disconnected.** The test asks the [Codex app server](https://developers.openai.com/codex/app-server/) to list the tools that actually loaded. An enabled entry alone can hide a failed connection. The sample must offer only `baseline` and disappear on restart. Press Control-C to stop early. If the sample changed or remains in use, inspect the location printed in Terminal.

**Recording stays off.** A [prompt hook](https://developers.openai.com/codex/hooks/) can identify a turn without proving who submitted the request. The same hook can be registered in more than one place. The [existing check](../../server/agents/codex/correlation.ts) keeps even a matching turn unauthorized. The sample installs no hooks. **Autosave stays off** because this test has no private chat, selected task or permission to save. Codex Desktop keeps its separate reviewed workflow.

### Codex Desktop

[Desktop drafts](lessons.md#codex-desktop-drafts) have their own local approval in Lesson Sources. Installation checks, activity counts, explicit task saves and draft delivery are separate. The draft sender cannot read tasks or save lessons.

Choose **Connections → Add client → Codex Desktop → Check installation**. The tested build is ChatGPT 26.1218.51550 (48034) in Applications, with its own Codex executable. A different app or build can appear unverified. This checks the signed files only. It opens no chat, installs no skills and contacts no model.

For a project with [reviewed access already set up](architecture.md#review-one-saved-handoff-in-codex-desktop), check the six digits, project folder and destination before choosing **Show tasks**. Cancel an unexpected request or a mismatch.

- **Resume** in a new chat with `$project-memory-resume`. Choose a task, inspect **Preview**, then use **Send once** to share it with this chat and model.
- **Save** with `$project-memory-save`. For an update use the same chat. There is no reference to paste. Check the changes and removals before **Save** or **Create**. If the result is uncertain, resume in a new chat to check the last confirmed version before retrying. See [save review](architecture.md#save-a-handoff-in-codex-desktop).

Recording and autosave stay off. A CLI connection or matching turn cannot establish that a person submitted work in this Desktop chat. An automatic save also needs separate permission, a private chat and a selected task. A reviewed transfer grants no ongoing access.

### Grok CLI

Use Git and the native Grok Terminal app on an Apple silicon Mac. The tested build is 2.0.25. Open **Connections → Add client → Grok CLI** and copy the [command](../../scripts/mac/dashboard/check-grok.command) into Terminal. It uses an empty project and temporary settings. No sign-in, trust change or work prompt is needed.

Look for **Grok CLI found the sample tool and disconnected.** An enabled entry can point to a broken server. The [test](../../scripts/mac/dashboard/check-grok.mjs) checks for a working connection and only the `baseline` tool, then checks removal. Press Control-C to cancel. If Terminal reports a retained sample, inspect only the printed folder.

This checks Terminal. Use the [Agents Window](https://docs.grok.com/build/agents-window/mcp) separately for Grok Build. **Recording stays off.** [Grok Terminal hooks](https://docs.grok.com/build/features/hooks) can also come from Claude Code or the desktop app. The test cannot prove a person submitted a prompt in this Terminal or distinguish repeated delivery. **Autosave stays off.** The connection has no private chat or permission to save a task.

### Cursor

Open **Connections → Add client → Cursor → Check installation**. Project Memory checks the signature and editor files for Cursor 3.35.11 at `/Applications/Cursor.app`. A different build can work and still appear unverified. The check never opens Cursor, changes settings or contacts a model.

An installed editor can have several windows. Verify one local project folder in the editor. Keep Cursor Agent, remote workspaces and the Grok Build Agents Window separate. [Cursor can load both project and global settings](https://cursor.com/guides/coding-agent-mcp). A new folder alone cannot isolate a test.

For an approved [synthetic review](ask-me.md), check the folder before choosing a task. **Cancel** keeps the text local. **Copy for chat** replaces the clipboard. Pasting can share the text with the selected model service. The local review window and cancellation were tested separately. Tool discovery in a live editor window remains unverified. Shared events cannot establish which person and chat initiated a request. The check grants no task access and enables neither recording nor autosave.

### Grok Build

Choose **Connections → Add client → Grok Build → Check installation**. The tested Mac app is Cursor 3.35.11 in Applications. It includes a signed Grok Build launcher. Project Memory checks that launcher separately from the editor. A different version remains unverified. The check opens no window, starts no model and changes no settings.

In the [Agents Window](https://docs.grok.com/build/agents-window/agent/agents-window), check **This Mac**, the local folder and the model. A task can move to the cloud. Stop if the location or recipient changes. For a tool connection, check [Available Tools](https://docs.grok.com/build/agents-window/mcp) in that window. A Terminal check cannot tell you what this chat sees. A fresh folder can still use [account settings](https://docs.grok.com/build/agents-window/customize-cursor).

If the [sample review](ask-me.md) is already set up, use `/project-memory` in a local chat. Check the folder in the Mac window before choosing **Show tasks**. **Cancel** keeps the text local. **Copy for chat** replaces the clipboard. Anything pasted into a chat can reach its provider. The review skill and the tool list are separate.

The local review launcher and cancellation were tested in a disposable project. Live discovery in the Agents Window remains unverified. A shared tool cannot prove which chat receives a reply. Recording requires a verified local user request. Autosave also needs a private chat, a selected task and permission to write. This check enables neither.

### Models and other apps

[Ollama](https://docs.ollama.com/quickstart) can provide a model to Claude Code or Codex CLI. Check which model and service receive the request, including whether the model runs in the cloud. [LM Studio chat](https://lmstudio.ai/docs/app/mcp) supports local tools, separately from using LM Studio as a model service for Codex CLI. No LM Studio chat integration has been verified here. [Google's custom app instructions](https://support.google.com/gemini/answer/17209137?hl=en) describe a server URL for web and mobile. No local connection to Gemini for Mac has been verified. The app starts no network listener.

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
