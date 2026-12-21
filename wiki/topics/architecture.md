# Project Memory architecture

Purple marks MCP calls. Blue marks an entry point or source. Amber marks a check or decision. Green marks scoped data or storage. See the [client guide](./client-setup.md) for setup and limits.

```mermaid
flowchart TB
    client["Configured agent"] <-->|Calls and replies| mcp["MCP over stdio<br/>mcp SESSION"]
    mcp --> bound["Explicit session<br/>One named task"]
    manual["Direct CLI command"] -->|No MCP| bound
    ide["Cursor or Grok Build"] -->|Local skill, no MCP| review["Local IDE review<br/>You choose and approve"]
    host["Verified chat host<br/>Internal only"] <-->|Calls and replies| chat["Private MCP tools<br/>Optional lessons"]
    chat --> offer["Authorized titles<br/>Resume or start fresh"]
    hooks["Client hooks"] --> filter["Check policy<br/>Filter activity"]

    offer -->|Confirmed choice| scope["Scoped handoff<br/>One checkout and task"]
    review -->|Local consent| scope
    bound -->|Session key| scope
    filter -->|Activity only| db[("Private SQLite<br/>One per repository")]
    scope <-->|Read or save| db
    facts["Reviewed baseline"] -->|Project facts| db
    viewer["Paired viewer"] <-->|Permitted records| db

    classDef entry fill:#eaf2ff,stroke:#39669c,color:#102f54
    classDef guarded fill:#fff4dc,stroke:#ae711a,color:#553509
    classDef local fill:#e1f6f0,stroke:#237c69,color:#0e463a
    classDef protocol fill:#efe7ff,stroke:#7651b6,color:#351865,stroke-width:2px
    class mcp,chat protocol
    class hooks,client,manual,ide,host,viewer,facts entry
    class filter,bound,review,offer guarded
    class scope,db local
```

## Where MCP runs

The **Model Context Protocol (MCP)** carries tool requests and replies between an agent host and Project Memory. It grants no access by itself. For example, after an explicit binding, the host starts [the configured command](../../server/agents/configuration.ts) `cli.ts mcp SESSION` with a private session key. The host sends a JSON-RPC `tools/call` for `preview` over standard input. The [MCP server](../../server/mcp/serve.ts) validates the request, dispatches it through the session check and returns a result or error over standard output. A successful [preview](../../server/retrieval/history.ts) returns one checkpoint without claiming it.

| MCP entry | Tools and limits |
| --- | --- |
| `mcp SESSION` | The [standard tools](../../server/mcp/tools.ts) are `baseline`, `history`, `preview`, `claim` and `checkpoint`. They cannot report or recall lessons. |
| `baseline-mcp` | [Grok terminal](../../server/agents/grok/terminal.ts) can request reviewed baseline context only. |
| `handoff-mcp --isolated` | [Supervised resume and save](../../server/agents/manual.ts) require a separate operator terminal. |
| Internal verified connection | The [host](../../server/agents/connection.ts) uses the same MCP responder with `list_tasks`, `choose_task`, `autosave` and `close_memory`. Only eligible connections can add [lesson tools](../../server/mcp/lessons.ts). |
| Shared desktop signal | [This responder](../../server/agents/cursor/signal.ts) exposes only `list_tasks` and returns an incomplete result. It has no store. |

Direct CLI commands such as `preview`, event hooks, the local `/project-memory` review skill and the [paired viewer](../../server/viewer/serve.ts) each use their own path outside MCP.

## Trace a request

[Git identity](../../server/projects/identity.ts) identifies the repository and checkout. Linked worktrees share a project database. Task access still depends on the checkout and binding. The [store](../../server/store/access.ts) checks the file and schema, runs expiry and executes the operation in a transaction. Only explicitly enabled projects accept task operations.

| Where the request starts | Follow the source | What the caller can do |
| --- | --- | --- |
| [Client hooks](./automatic.md) | [Dispatch](../../server/agents/hook.ts) → [bound session](../../server/sessions/operate.ts) or [automatic observation](../../server/sessions/automatic.ts) → [filter](../../server/capture/observe.ts) | [Worker and automation markers](../../server/agents/automation.ts) are refused first. `hook` requires an active session key. `auto-hook` checks the interactive checkout, native conversation and event policy. Both observation paths require filtered-event capture to be enabled. Accepted activity is saved as summaries, and rejected payloads never become searchable records. Observation grants no task access. |
| Explicit session | [Dispatch](../../server/cli.ts) → [check the binding](../../server/sessions/bind.ts) → [route the operation](../../server/sessions/operate.ts) | An explicit session targets one named task. Preview leaves a record available. [Claim](../../server/handoffs/claim.ts) is a separate operation. An ordinary `checkpoint` adds history without changing the current handoff selection. In the [isolated terminal](./manual-handoffs.md), an operator-approved `resume` reads the selected checkpoint, and each supervised `save` attempt [requires a fresh resume and fresh operator approval](../../server/sessions/manual.ts) plus a matching selection version. |
| [Cursor or Grok Build](./ask-me.md) | [Review panel](../../server/agents/ask/review.ts) → [local operator](../../server/sessions/operator.ts) | The person chooses the task, controls copying and approves any replacement. A shared editor connection cannot receive private notes through this flow. |
| Verified chat host | [Check the connection](../../server/agents/connection.ts) → [enforce chat state](../../server/sessions/conversation.ts) | This internal path needs independent host verification and a [grant](../../server/projects/grants.ts). The [instruction](./first-message.md) alone cannot enable it. |
| Paired viewer | [Project requests](../../server/viewer/request.ts) → [task controls](../../server/viewer/selected-task.ts) | The person can browse permitted records and manage individual checkpoints. General project browsing excludes handoffs from verified chat connections. Filtered hook activity has its own timeline. |

Of the two hook paths, only `auto-hook` can return [baseline context](../../server/baseline/context.ts) at startup or on an eligible Claude Code or Codex `UserPromptSubmit`. It supplies current [reviewed facts](./baseline.md) once per distinct context for that checkout, client and conversation.

## Follow one automatic handoff

This path is internal. A normal client installation cannot enable it.

1. **Choose.** [Offer](../../server/sessions/offer.ts) only authorized titles. When the request is ambiguous, ask before reading. [Choosing](../../server/sessions/choose.ts) a continuation binds the chat before reading one handoff. Choosing new work returns no note, even if exactly one task exists.
2. **Save.** [Autosave](../../server/sessions/autosave.ts) checks the last receipt. New work gets an identity at its first save. [Save](../../server/handoffs/save.ts) compares the observed version and commits the checkpoint and current selection together. A conflict stops the update. Use a fresh authorized chat to reconcile. Close memory on a topic switch.

A trusted launcher can route a verified connection through the [consultation adapter](../../server/agents/consultation.ts). It observes a single preselected signal after a real checkpoint and leaves the MCP reply intact. The [pilot procedure](lessons.md#supervised-cli-pilot) requires a separate host decision about when the work is complete. No client configuration or grants are installed.

For a [supervised Codex Desktop chat](lessons.md#supervised-desktop-pilot), the host supplies the approved peer, chat and model to [desktopPilot](../../server/agents/codex/pilot.ts). An app-created chat is limited to its first turn. For an ordinary chat the supervisor must also attest each [user submission](lessons.md#ordinary-desktop-turns) independently. The adapter compares each MCP tool call with that approval before dispatch. Later turns reuse the same task binding. Discovery alone cannot select a task. No ordinary chats are enrolled by default. The [hook correlation diagnostic](lessons.md#hook-and-tool-call-correlation) reports whether a hook and a tool call name the same turn. It never grants access.

## How a lesson gets back to an agent

**Recall is a request.** Project Memory never pushes a hint when a task opens. The return arrow ends at the agent that called `recall_lessons`. A trusted host can separately [observe a test attempt](lessons.md#what-happened-after-a-lookup). It can count a method it witnessed and an answer it checked. Neither proves the hint caused success.

```mermaid
sequenceDiagram
    participant A as Working agent
    participant M as Private MCP tools
    participant P as Project Memory
    participant V as Trusted verifier
    Note over A,P: After a failed method, a different fix and a successful check
    A->>M: autosave
    M->>P: Save checkpoint for this task
    P-->>M: Saved
    M-->>A: Fresh receipt
    A->>M: report_lesson
    M->>P: Validate report against the saved fields
    P->>P: Keep eligible candidate private
    opt New candidate with one matching rule and a completed check
        P->>V: Measure both methods independently
        V-->>P: Expected, before and after
        P->>P: Recheck source and proof history<br/>Mark proofs disputed on failure, conflicting method<br/>or prior dispute. Withhold matching hints.
    end
    P-->>M: Report status
    M-->>A: candidate, duplicate or skipped
    Note over A,P: Later, with a current checkpoint on the authorized task
    opt Trusted host starts a local evaluation before the first lookup
        V->>P: Bind one rule and input to this saved task
    end
    A->>M: recall_lessons with operation and symptom
    M->>P: Check authorization, selection and evidence
    opt Eligible older proof and a rule safe to repeat
        P->>P: Confirm the same checkout and Git ancestry
        P->>V: Compare both methods on the reader's commit
        V-->>P: Fresh result for this request
        P->>P: Recheck permissions, selection, commit, rule and proof
    end
    P-->>M: Up to three reviewed hints or an empty list
    M-->>A: Untrusted hints for the agent to check
    opt Evaluation in a disposable project
        Note over A,V: Other references remain available
        A->>V: Work through the host's test tools
        V->>P: Signal a witnessed method when complete
        A->>V: Submit an answer
        V->>P: Request grading on the same input
        P->>V: Request the independent measurement
        V-->>P: Expected and actual result
        P->>P: Recheck task and proof, update temporary counters
        P-->>V: Aggregate totals only
        Note over M,P: No feedback tool or change to the original proof
    end
```

- **Report.** The [optional tools](../../server/sessions/learning.ts) require an approved fresh chat, a compatible host and separate project opt-in. Supported clients on this internal path are Claude Code, Codex CLI, Codex Desktop and Grok CLI. The agent must [report](../../server/lessons/call.ts) a checked fix separately after saving. The [source check](../../server/lessons/source.ts) matches the writer, task, version, revision and saved fields. A candidate receipt says nothing about verification. A missing or unsuccessful [independent check](../../server/lessons/verify.ts) leaves the handoff intact. An unavailable measurement records no proof. After source revalidation a failed comparison [disputes every retained proof for that problem](../../server/lessons/record-proof.ts), withholding even earlier successful hints. Even a passing comparison does this if a retained proof has a different resolution or reported check, or is already disputed. The [problem key](../../server/lessons/rule.ts) combines the operation, symptom and normalized failed method within the project.
- **Recall.** An [eligible reader](../../server/lessons/reader.ts) needs a current checkpoint at the bound task version in the same checkout. A new task must save first. A chat resuming an eligible task can [request hints](../../server/lessons/recall.ts) for an operation and symptom. Current proofs take priority. [Reuse after a commit](lessons.md#reuse-after-a-commit) needs a checkpoint on that commit and a fresh, successful comparison against it. The returned text comes from reviewed guidance. The original private note stays at its source.
- **Share.** A separate sanitized hint requires [human approval](../../server/lessons/sharing/review.ts) of its exact wording and destination. A [fresh check](../../server/lessons/sharing/read.ts) validates both projects on read. Lesson tools neither query Brain for hints nor publish lessons to it. The separate offline [trial](../../server/brain/trial.ts) evaluates supplied comparisons without opening the private store.
- **Use.** [Agent instructions](./lesson-instructions.md) ask the agent to check relevance independently. A later checked fix needs its own save and report. The service cannot infer that a recalled hint caused it.

The [synthetic client test](../../tests/unit/agents/learning.test.ts) shows this boundary. A Claude connection saves and reports. A different Codex task gets no hint before saving, none for a different operation and one matching hint after saving. Its read leaves the original task unchanged.

To check a change, start with [task selection tests](../../tests/unit/sessions/contrast.test.ts), [save conflicts](../../tests/unit/handoffs/save.test.ts) or [lesson recall](../../tests/unit/lessons/recall.test.ts). Update this map when a boundary changes. See [private memory](./private-memory.md) for the decisions behind it.
