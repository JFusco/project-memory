# Private task memory

Git identity selects a project database. A worktree and task select the allowed records. An interactive agent needs an explicit task binding for handoffs. [Automatic capture](./automatic.md) uses a separate observation timeline per conversation. It never grants operation access. Search, preview and claim are separate actions. Credentials, raw agent history and private context stay outside published guidance.

## Choosing and continuing work

See the [architecture map](./architecture.md) to trace each path to its source.

An approved primary chat starts unbound. On the first substantive request the [static AGENTS.md rule](./first-message.md) asks for [authorized titles](./task-discovery.md) only. One available task is insufficient by itself. Resume a clear match, offer a choice when uncertain, or start fresh for new work. Wait for the service to confirm before reading a handoff. Keep access off if the list is incomplete. The instruction itself grants no access.

An opted-in chat can autosave meaningful changes to its bound task. Stop on conflict or lost access. On a topic change, close the binding and leave memory off for the rest of that chat. Reading a handoff leaves it unclaimed. In the manual workflow, claim only the exact record you reviewed.

Check the [client limits](./client-setup.md) first. For a disposable project, use the [manual fallback](./manual-handoffs.md) or the [local review skill](./ask-me.md) in Cursor and Grok Build. A shared desktop connection cannot establish a private recipient. [Lesson reuse](./lessons.md) requires separate consent and independent checks.

## Decisions and evidence

See [the pilot journal](../journal/2026-12-13-private-memory.md) and [pilot evaluation](./evidence.md).

The [capture guide](./automatic.md) explains lifetime counts, fixed reason codes and safe topic extraction. Rejected payloads never become search records. See [the decision record](../journal/2026-12-13-private-memory-skip-reasons.md).

See [Retain safe topics from longer prompts](../journal/2026-12-13-long-prompt-capture.md) for the 30-day activity window and the limits of historical counts.

See [Seed private project baselines](../journal/2026-12-13-project-baseline.md) for source freshness and private agent context.

See [Verify the Grok terminal launcher](../journal/2026-12-13-grok-terminal-context.md) for the local shell and runtime checks.

See [Supply desktop notes before the first turn exists](../journal/2026-12-13-desktop-baseline.md) for desktop generation IDs and startup limits.

The [project explorer](../journal/2026-12-13-project-explorer.md) gives the paired viewer project-wide reads. Agent sessions still require task scope. Only an explicit review can present a withheld note to a person.

[Storage compatibility](../journal/2026-12-19-store-compatibility.md) is checked before application writes. A rejected file must be preserved together with any SQLite sidecars. Older writers require separate isolation.

[An unbound connection](../journal/2026-12-19-live-connection.md) reserves a verified interactive transport without selecting a task. The internal launcher requires independent host evidence and remains unavailable to real clients.

[Current handoffs](../journal/2026-12-19-current-handoff.md) use one explicit versioned checkpoint selection per worktree and task. An empty or inaccessible selection never falls back to ordinary history.

[Correcting, claiming or forgetting a selected checkpoint](../journal/2026-12-19-handoff-mutations.md) advances its version in the same transaction. A claim or deletion leaves the selection empty.

See [manual handoffs](../journal/2026-12-19-manual-handoffs.md) for the explicit operator channel and single-use observed version.

[Private task discovery](../journal/2026-12-19-authorized-titles.md) requires a matching local grant on a verified primary connection. It offers temporary choices without note text.

[Chat binding and scoped autosave](../journal/2026-12-19-chat-binding.md) limit each authorized automatic chat to one task. Automatic notes stay out of project browsing.

The [shared first-message rule](../journal/2026-12-19-first-message-rule.md) is an inactive documentation template. Trusted local approval remains independent.

The [new-work choice](../journal/2026-12-19-new-work-choice.md) clarifies the automatic tool descriptions and first-save fields without broadening permissions.

The [chat availability signal](../journal/2026-12-19-chat-availability.md) points verified automatic connections to the shared project rule. Startup leaves the chat unbound and returns no task data.

[Separate Desktop and CLI approvals](../journal/2026-12-19-desktop-grants.md) preserve the shared Codex thread reservation while checking each client and provider independently.

### Desktop discovery callbacks

Keep the shared desktop endpoint free of private data. The [internal callback](./client-setup.md#desktop-title-replies) can replace one incomplete response with authorized titles only after independent verification. A missing callback, an unknown recipient or a shared private channel leaves discovery off. Selection and saving remain separate.

The [desktop routing rule](../journal/2026-12-19-desktop-routing-labels.md) refuses automatic model selectors as fixed recipients. A fixed label still requires independent proof of the actual provider. Revoke unresolved grants before rolling back the rule.

The [execution mode check](../journal/2026-12-20-headless-desktop.md) keeps `headless` out of both desktop recipient fields.

The [local task review](../journal/2026-12-20-local-task-review.md) uses the same versioned handoff as an independently authorized chat. The operator chooses one task and approves the exact proposed change. This creates no desktop grant and never returns a note to a shared tool.

The [IDE handoff review](../journal/2026-12-20-ide-review.md) keeps task selection and update approval in local macOS dialogs. Sharing a preview takes an explicit copy and paste.

The [lesson report contract](../journal/2026-12-20-lesson-contract.md) separates a reported outcome from independent verification.

The [private lesson candidate](../journal/2026-12-20-lesson-candidates.md) ties a structured observation to a single authorized checkpoint without duplicating its prose.

The [project guidance check](../journal/2026-12-20-verified-guidance.md) separates independent evidence from reports and limits recall to reviewed hints.

A [human sharing decision](../journal/2026-12-20-lesson-approval.md) can authorize an exact hint for one recipient while its original evidence remains eligible.

The [lesson tools](../journal/2026-12-20-lesson-tools.md) add optional report and recall operations to supported fresh chats without changing the default handoff tools.

The [dependency rules](../journal/2026-12-20-core-boundaries.md) keep project facts and new core operations independent of client adapters.

[Hook normalization](../journal/2026-12-20-hook-normalization.md) runs after workspace checks and before observation.

[Selected task lookup](../journal/2026-12-20-viewer-task-lookup.md) checks the stored checkout identity before serving current records.

[Baseline note consumers](../journal/2026-12-20-baseline-aliases.md) use the same validation and approved section list.

[Claim controls](../journal/2026-12-20-claim-controls.md) distinguish scope refusals from a failed test setup.

The [guide migration](../journal/2026-12-20-wiki-guides.md) puts setup and operating instructions alongside the decisions they explain.

The [architecture walkthrough](../journal/2026-12-20-architecture-map.md) links the data flow to source files and tests.
