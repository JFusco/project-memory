# Project Memory lesson contracts

An explicitly opted-in, verified connection can use [optional lesson tools](lesson-instructions.md). No tool can enable learning, provide its own verification or approve sharing. The existing task handoff remains separate.

## Private review inbox

A pending suggestion is unverified. Its reported check describes what the writer says it tried. It confers no task access, independent proof, recall eligibility or sharing permission. The Mac app can review submissions. Writer approval and registration are separate. The existing task-bound candidate path continues independently.

The [private card filter](../../server/privacy/lesson.ts) allows complete descriptions such as “Resetting a password failed” and “API token expired”. Never include a value, assignment, transcript, path or contact information. Other forms of memory keep their existing filters.

The same filter runs when you reopen a saved card. If an older card contains wording outside the supported descriptions, it stays stored but counts as **withheld**. You cannot open it or use **Forget** for that card alone. Turning off learning clears withheld cards along with **all other private lessons for the project**. Leave learning on if you want to keep those records.

A trusted host selects an existing saved folder and attests the actual client, local installation, checkout, revision and current approval. A proposal carries only the six draft fields. Under the first write reservation, the configuration owner must supply a complete current roster for this folder, project and learning period. The first accepted write installs the inbox and that roster atomically. Versions 5, 6 and 7 become 8, 9 and 10 respectively. Once installed, only the stored proposal approvals apply, even when the list is empty. Replacing an approval removes its pending copies. A disconnected writer must receive fresh approval before submitting again.

The [local preview](../../server/lessons/inbox/preview.ts) rechecks stored fields, counts withheld items and shows one valid copy per equivalent fix in this checkout. A retry across commits keeps the original time. Each source copy occupies one pending slot. Warn the operator and refuse new distinct drafts at 200 pending or 400 total pending and dismissal markers per project. Leave existing work intact.

[Dismissing](../../server/lessons/inbox/dismiss.ts) a live token removes every matching copy in this checkout. One marker covers current approvals, including silent writers. A later approval can propose the same fix. Unreviewed copies and markers expire after 30 days from submission or dismissal respectively. Reserved private saves survive expiry and writer withdrawal until forgotten, project disable or withdrawal of learning. Use **Lessons → For review** on the Mac. Open a suggestion to read its reported check, edit its classification or wording and choose **Save privately**, **Dismiss** or **Cancel**. Editing changes only the pending form. If the engine rejects an edit, correct the highlighted field in the same window and decide again. Leaving the screen, losing the connection or reaching ten minutes cancels a pending review. A suggestion cannot be saved or dismissed while a matching copy is withheld. Other suggestions stay available. **Saved tasks → Task reports** shows the last 30 days of task-associated evidence.

An explicit [save](../../server/lessons/inbox/save.ts) consumes the original copies and suppresses that original from all writers across commits in this checkout, even after edits. It does not silently suppress different wording. Read the private version in **Saved**. Confirm [Forget](../../server/retention/lesson-saved.ts) to allow a new proposal. A corrupt save is withheld. Turning learning off clears withheld entries along with every other private save for the project.

In **Saved**, open a card to see how it was saved. **Reviewed and saved privately** includes existing saves. **Reported automatically** is reserved for reports from a future automatic writer. Only the opened native panel shows a receipt for a report. Hover over the short receipt for the full value. Neither origin establishes that a fix worked.

For a reported card, **Forget** removes the text and receipt together. A fingerprint of the same wording and category in this checkout blocks automatic repeats for 30 days. The next maintenance write clears expired fingerprints. Withdrawing learning removes them all. A project can hold at most 400 automatic reports and unexpired fingerprints combined. Reserving that space lets you forget any retained report without dropping a different fingerprint. Manually reviewed cards have a separate lifecycle.

The [internal confirmation operation](../../server/lessons/inbox/confirm.ts) supports an unassigned draft when a person confirms the destination and text together. The [native editor](#review-a-desktop-draft) calls this operation only for an eligible private save. It leaves matching pending copies intact and refuses a duplicate. A human save alone grants no client approval, proof, recall or sharing rights.

If a result is unknown, refresh both collections before making another decision. A lost acknowledgment does not prove that the write failed. Follow the [recovery guidance](../../README.md#if-a-store-is-unavailable) before changing versions.

### Check test file selection

When a **Test · Incomplete result** suggestion describes missed test files and every contributor submitted it at the current commit, you can link a Node file selection check before choosing **Save privately**. Editing the suggestion clears the choice. Leave it unchecked for an unrelated issue, even if the category matches. Open the lesson in **Saved** to see a fresh result.

- **Search compared** means a top-level search missed tracked files that a recursive search found on one commit. This can explain a bad count even when the project's test command already worked.
- **Fix verified** means the test pattern in the sole parent commit missed files and the changed pattern selected every matching file. The matching test paths and contents must be identical in those two commits. Only that change in file selection is verified.
- **Contradicted** means the completed comparison disagreed with the expected selection. **Unsupported** means the project uses a different setup. **Unavailable** means the check could not establish a result. **No independent check** includes earlier saves.

The [check](../../server/lessons/inventory/measure.ts) reads committed files. It never runs project commands or test cases. The text remains a report. The result refers to the saved commit at the time you opened it. Reopen to check again. Missing approvals, incomplete history and a new checkout revision cannot prove a fix. You can still read or forget the lesson after a writer loses permission.

Supported commands in the root package manifest use a single quoted pattern such as `node --test 'tests/unit/**/*.test.ts'`. The root can be `test` or `tests`, optionally followed by `unit`. The selector can be shallow or recursive with one of the extensions `ts`, `js`, `mjs` or `cjs`. See the [exact grammar](../../server/lessons/inventory/descriptor.ts). Other runners need their own checks.

The first successful linked save adds [a private association](../../server/store/provenance.ts). Layouts 8, 9 and 10 become 11, 12 and 13 respectively, preserving existing proof and sharing capabilities. A later task proof or sharing upgrade retains these associations. Listing, reading and saving without a link never install this extension. Earlier builds refuse the newer layout. Keep a compatible reader for existing data. Never change the version number by hand.

## Recall a missed Node test pattern

In **For review**, select the check for missed Node test files. A second option lets the listed contributors request a prewritten hint automatically. Both options start off. Editing the suggestion resets them. Save privately to approve just this match. A positive answer tells those clients a matching lesson was saved. It contains no lesson text, author details, paths or task information. Forget the lesson or revoke access in **Lesson Sources** to stop future hints. Earlier saves never opt in.

Use a separate local stdio registration named `project_memory_recall` with the installed `/Applications/Project Memory.app/Contents/MacOS/ProjectMemory` executable, exactly one argument `--lesson-recall`, and the working checkout as its current directory. Allow only `check_nested_node_tests` on that registration. Keep `--lesson-proposals` separate. Neither command can select or read a task. The same [client identity and checkout requirements](#lesson-sources-on-this-mac) apply. Restart the client after registration or approval changes.

When committed Node test discovery appears to miss nested files, call `check_nested_node_tests` once without arguments. Check any advice against local changes. The app never pushes a hint on startup or runs the tests. It can return a hint only when the earlier change qualifies for **Fix verified** and a later commit on the same checkout again misses files under the same directory and suffix. The app also checks that a recursive pattern would select every matching file now. A single **Search compared** result does not qualify.

Open a lesson in **Saved** to see whether you opted in to hints. This records your choice at save time. Each request still needs current access and a fresh match.

An unsuccessful lookup gives no information about the reason. The reader checks up to 64 recent eligible saves and at most three distinct earlier revisions. The 2.5-second decision limit includes queueing, authentication and the final permission check. A late result cannot be used by the next request. A busy, unsupported or changed checkout may give no hint. Continue normally in that case.

## Codex Desktop drafts

Open **Project Memory → Lesson Sources → Desktop drafts**. Check the selected checkout, local saved folder and supported build. Review the inline preview, then select **Allow Desktop drafts** or **Renew Desktop approval** only for the intended checkout. The click takes effect immediately. Only turning off drafts or clearing the queue requires a second confirmation. Enable learning separately first. Each connection starts with the approvals available then. Reconnect after adding or renewing an approval. An unsupported build pauses intake. Renewal keeps unexpired drafts and their original dates.

The [Desktop sender](../../scripts/mac/dashboard/Native/DesktopDraftClient.swift) uses the installed Project Memory executable with the single argument `--desktop-drafts`. The dedicated stdio registration exposes only [prepare_lesson](../../server/mcp/desktop-draft.ts). No registration is created by this screen. The sender accepts one eligible workspace claim from the signed installation. Metadata can be mislabeled. It cannot authorize a project write. A receipt says nothing about delivery.

After a tested correction the main conversation may suggest the problem, fix and reported check. For a reviewed repair, first require an accepted finding, applied fix, passing check and independent recheck on the current revision. Skip routine work and pending or unsuccessful reviews. Never open a second chat to capture a draft. Codex may retain tool arguments in its own history.

The private queue keeps each draft for up to 30 days by the Mac clock. Expiry runs at connection and queue activity. Physical cleanup waits while idle or offline. Duplicate submissions keep the original date. An approval accepts up to four eligible calls per rolling hour, 200 open drafts and 400 total drafts and temporary markers. The Mac holds at most 4,000 entries. A full queue refuses new suggestions. Nothing pending is evicted.

Revoking an approval removes its drafts, markers and rate history. Use this even for a checkout that moved or disappeared. If the clock goes backward, wait for it to catch up or explicitly clear **all** Desktop drafts and reset the queue clock. That also removes duplicate markers and rate history, so an identical new draft can appear again. Approvals and saved lessons survive a reset. Reconnect Desktop clients after a confirmed reset. Neither action changes CLI permissions.

For the [optional edit reminder](./automatic.md#optional-desktop-draft-reminder), add this rule to the selected checkout's `AGENTS.md` outside managed blocks. Keep it out of shared instructions for projects that have not opted in.

> In the primary interactive Codex Desktop chat, use the saved-task lesson workflow exclusively when it applies. Otherwise, before replying after a tested repair, look for `project_memory_drafts.prepare_lesson`, including deferred tools. Use it at most once after reproducing a nontrivial failure, applying a materially different fix and passing a relevant behavioral check. Follow its privacy rules. For a reviewed repair require an accepted finding and a successful independent recheck of this revision. Skip routine work, missing evidence, automation, delegated work and pending reviews. Never retry or claim delivery.

## Review a Desktop draft

Open **Lessons** and look under **Desktop drafts** on **For review**. With no project selected the Desktop list is available from Lessons directly. You can review a suggestion before choosing a project. Its presence means a client proposed a lesson. The reported check is the client's description. Independent verification is separate.

- Select **Review** to inspect the problem, fix and reported check. Check the checkout and saved folder. If **Confirm project** appears, use it to unlock editing for the displayed folders. This leaves your dashboard selection unchanged. Only the separate save action keeps a lesson. A different checkout of the same project cannot receive this draft.
- If the project changed after the draft arrived, check that the lesson still applies. Changes while the editor is open invalidate the decision. Review a fresh copy before saving.
- **Save privately** keeps the edited lesson and removes the suggestion in one operation. **Cancel** leaves it for later. **Dismiss this draft** removes its text. Either decision suppresses the original suggestion until its original 30-day deadline, even if you forget a saved lesson.
- If the app cannot confirm a decision, check both **Desktop drafts** and **Saved** before trying again. Select the original project and saved folder for recovery. If recovery stays blocked, keep all project and queue files in place, including SQLite journals. Never remove a journal by hand.

Intake is separate from saving, verification, recall and sharing. Live client registration requires separate delivery. The checks here use disposable projects.

### Restored copies

The following reset applies only to an incompatible copied queue after ruling out an interrupted save. It discards all unassigned drafts from use.

Desktop approvals and drafts are stored in `~/Library/Application Support/local.projectmemory.dashboard/Unassigned/`. If a copied or restored queue makes Desktop drafts unavailable, stop the app and connected clients. Move the entire `Unassigned` folder, including its database and any sidecars, to a separate private local backup folder. This disables all Desktop approvals and removes their pending drafts, markers and rate history from use. Reopen Desktop drafts, approve the intended checkouts again and reconnect their clients.

## Lesson sources on this Mac

Choose the exact checkout and its local saved tasks folder under **Project settings** in the project menu. Open **Connections → Lesson Sources** or **Project Memory → Lesson Sources** in the menu bar. Check the project and saved folder shown. Choose **Enable learning** if needed. Choose the checkout and action before checking the clients you want to change. Use **Preview** to check the impact. Confirm the action in this window. Approval lets a compatible installation send an unverified suggestion. It grants no access to tasks or ability to save or share a lesson. Learning and storage capacity are shared by checkouts of the same project.

**Direct client registration.** Use a single operator-managed stdio registration named `project_memory_proposals` with command `/Applications/Project Memory.app/Contents/MacOS/ProjectMemory` and the single argument `--lesson-proposals`. Start it in the working checkout. Never point a global registration at one fixed project. Allow only `suggest_lesson` on that exact trusted command. Check effective settings, including imports and project overrides, before granting an exception. If a substitution could inherit it or prompts cannot be narrowed to this one tool, leave the registration off. No existing Activity or task registration grants this permission. Restart the selected client after initial approval or renewal. The connection binds to its original permission. A busy or unavailable installation at startup can require a reconnect.

| Surface | What must be established |
| --- | --- |
| Claude Code | Use a private local project registration. Check the signed foreground client and the inherited checkout in a standalone Apple Terminal shell. |
| Grok CLI | Use the direct path only when the signed client starts the tool itself. For the bundled helper see [Confirm a Grok draft](#confirm-a-grok-draft). |
| Codex CLI | The foreground client and the server process must both start at the checkout. The signed npm installation must use the expected global package directory and, when wrapped, the signed Node binary in /usr/local/bin. A server starting in the Codex configuration folder cannot qualify. |
| Codex Desktop | The CLI writer is unavailable. See [Desktop drafts](#codex-desktop-drafts) for the separate unassigned queue. |
| Cursor | The shared desktop host does not establish the active checkout. Unavailable. |
| Grok Build | The Agents Window can share the Cursor host. Unavailable without trustworthy workspace evidence. |

Integrated terminals and nested agents with another host in the process chain are unsupported. A pseudo-terminal cannot prove that a person initiated a call. A subagent sharing its parent's connection can look like that parent. The client name describes an installation. It says nothing about which person, model or chat wrote a suggestion. An unidentified sender or a shared host without individual client and checkout proof cannot submit a draft. No desktop route qualifies for this project-bound CLI writer. Approvals alone do not demonstrate a live submission. The mode check rejects known noninteractive launches. A command word such as review after initial command-line options can also match. Start the client in the checkout, then enter your request in the session.

Before activation, use disposable projects to test two different checkouts concurrently, workspace changes, cached tool discovery, denied requests, a third unrelated project and repeat calls without prompts. Verify every reader and writer uses the compatible layout. Test a registered client separately from its static signature. A missing event does not establish failure.

**What the client sends.** The [tool](../../server/mcp/suggestion.ts) asks the primary session for a concrete failure, a changed approach and a successful reported check, plus the operation and symptom. The host supplies the version and destination. No transcript, task text, proof or history is requested. A malformed or unsafe input can produce a fixed error based on the submitted fields alone. Every private outcome gives the same unconfirmed response. Do not retry. Equivalent content is suppressed in this checkout. New wording can produce a separate suggestion. Human review determines whether the proposed fix is useful.

For a reviewed fix the primary session waits for the matching commit and independent review. Check the structured eligibility result for this checkout and the matched revision. A missing or stale result, an unrelated finding or an unavailable checkout means skip the suggestion. Send one newly written description only. The helper supplies no draft text. This is guidance for the caller. A reviewed repair carries no proof badge or review identifier.

**Changes and recovery.** Revoke removes the selected approvals and their pending copies in the approved store and learning period. If the store changed or an old approval is from a previous learning period, revocation removes only the installation approval and leaves stored copies untouched. A saved lesson remains until forgotten or learning is withdrawn. Review related checkouts before withdrawing learning. It removes lesson data for the entire project. Enabling learning again requires fresh approvals. Updating a signed client can pause an existing approval. Check the new build and repeat the qualification steps, then renew the client in Lesson Sources. Renewing a compatible build preserves its pending work. Reconcile removes incomplete permissions without granting new ones. Refresh after a lost response. Never repeat an uncertain write automatically.

**Moved saved folder.** Prefer revoking the previous approvals before a move. If the original project database is already missing, select the same live checkout and a configured saved folder for that project. Use Revoke to remove its old installation approvals. This leaves all stored copies alone. If the original database is present, revoke from its original folder. No approval transfers. Check each linked checkout separately and reconcile before granting new access.

**Restored CLI approvals.** A copied or restored approval database can make CLI Lesson Sources unavailable for every project. Stop the app and connected clients. Preserve a private backup of the original files. In `~/Library/Application Support/local.projectmemory.dashboard/`, the CLI approval database is `682932974bc7b3e5b232569824294edc942269dd3e4067b8b791161589644b3d.sqlite`. If it was restored or replaced, move only this file and any matching `-journal`, `-wal` and `-shm` sidecars together into a separate private folder. Do not edit the files or move saved tasks. This disables all CLI installation approvals on this Mac.

Reopen Lesson Sources for each configured project. Check affected clients in each checkout. **Reconcile access removes pending copies for those permissions.** Review the impact before confirming. Saved lessons remain. Once differences are cleared, qualify and approve each required client again. Restart the clients. If the installation remains unavailable, stop and preserve the files.

A missing approved checkout can prevent the first submission for the whole project. Select it from the related checkout list and revoke its approvals. Stop proposal routing for rollback. Keep compatible readers. Never downgrade a migrated folder or withdraw learning to roll back the app.

The installation keeps CLI approvals in one owner-only SQLite file. The CLI installation lock precedes the project lock. Each file commits separately. If one commit fails, reconcile the incomplete permission before trying again. The CLI approval file uses DELETE journaling, EXTRA synchronization and fullfsync. These settings cannot guarantee a particular disk survives sudden power loss. A cancellation observed before the final transaction check aborts the write. After that point, check the list locally because a missing reply cannot establish whether the draft arrived.

### Confirm a Grok draft

For an interactive Grok CLI that uses the bundled helper, open the approved checkout in standalone Apple Terminal. In that project only, configure one stdio server named `project_memory_proposals`. Set the command to `/Applications/Project Memory.app/Contents/MacOS/ProjectMemory` with the single argument `--grok-lesson-confirmation`. Use the project root as the working folder. Check for inherited or imported Claude and Cursor entries first. Do not register a duplicate. Keep tool permissions limited to `suggest_lesson`. Allow at least 120 seconds for a call. In **Connections → Lesson Sources**, allow Grok CLI for this checkout and restart the interactive client.

The Mac app checks the client and checkout before displaying the proposed category, problem, fix and reported check. Verify both folders and the text. **Send to For review** queues that copy as a private draft. **Cancel**, closing the panel or waiting 90 seconds leaves it out. Restart Grok before a new suggestion after a refusal. An overlapping request cannot open another panel. Avoid resending a correction after an uncertain response.

Look in **Lessons → For review** for receipt. This route cannot read tasks, request hints, verify a fix, save a lesson or authorize sharing. The inbox groups copies without retaining a separate helper label. Any pending group containing Grok therefore shows its source as unverified and cannot receive a new automatic inventory hint claim. Existing saved choices remain in place. To stop using this route, revoke Grok CLI in Lesson Sources and remove the project registration.

## Version 1

Use the [same schema definitions](../../server/lessons/contract.ts) for TypeScript inference and strict Ajv validation. All properties are required. Use JSON Schema 2020-12. Adapters must agree on a supported version before sending a report. If either end has no matching version, skip learning and continue ordinary work. Never down-convert an unknown report to a known version.

A fictional resolved failure looks like this.

```json
{
  "version": 1,
  "trigger": "failure_resolved",
  "attemptId": "07243eb6-e452-4258-92f4-cb66839b39ce",
  "operation": "import",
  "symptom": "incomplete-result",
  "failed": "Read only the first page",
  "resolution": "Follow every continuation marker",
  "reportedCheck": "Reconciled source and target counts"
}
```

Use a fresh lowercase version 4 UUID for an attempt and reuse it on retries. Its only purpose is to correlate requests. An operation and symptom come from the closed lists in the schema. Each description must be trimmed, nonempty, well-formed single-line text up to 240 UTF-16 code units, including after compatibility normalization. The existing privacy filter and additional checks reject common sensitive patterns, slashes and contact markers. Filters cannot establish that text is safe to share. Never send raw messages, logs or confidential details.

The [validator](../../server/lessons/validate.ts) accepts decoded JSON objects. A transport must independently bound bytes before decoding. An invalid observation produces no report. Validate the service response separately. The only receipt fields are version 1 and one status from `candidate`, `duplicate` or `skipped`. Invalid output falls back to skipped. Never return input text, validator diagnostics, task identifiers or evidence in a receipt. The validation functions make no writes.

The report and recall tools share [field descriptions](../../server/lessons/contract.ts). Use the workflow that failed for `operation`. A test inventory that omits suites is `test` with `incomplete-result`, even when you use a search to diagnose it. A search that drops records is `query` with the same symptom. Use `unexpected-value` for a wrong value when the items are present and distinct.

## Private candidates

A trusted operator must separately opt a repository into learning. A client grant alone leaves it off. Only opting in upgrades a supported v1, v3 or v4 store to v5. Earlier builds reject that layout, even after withdrawal. Keep a compatible reader available. Disabling the project or withdrawing learning clears the candidates and ends the consent period. Enabling again starts a new period. Ordinary saved handoffs keep their existing retention rules.

The [candidate operation](../../server/lessons/candidate.ts) requires the active writer's current authorized selection, consent period, checkout and revision. The save must be newer than consent and at most one hour old. Match the report against the saved failure, decision and check exactly. Only the source reference, a scoped attempt digest, categories and time are stored. An identical retry returns a duplicate receipt. A conflicting retry is skipped.

Limit each project to 20 new candidates per hour-long window and 200 total. Expire candidates after 30 days on store access. Changing or deleting the original record drops its candidate in the same transaction. These references confer no permission to read a different task.

## Independent checks and project recall

The host can now [verify one candidate](../../server/lessons/verify.ts) using a trusted, application-supplied [rule](../../server/lessons/rule.ts). The host must supply its own rules. The host must define the exact failure, resolution, reported check, signal, rule version, independent measurement and a separate, reviewed hint. Never take a rule, executable check, expected value or hint from an agent or a repository. Bump the rule version whenever the measurement changes.

The host must measure the two methods against a known integer answer at the specified checkout and revision. For example, a synthetic five-row import returns three rows with the first page alone and five with both pages. A passing general test suite cannot supply this evidence. The check runs outside the store transaction. A fresh target binds its result to the source project, checkout, revision, task and checkpoint. Recheck the writer, grant, consent period, saved version and exact claim under lock before committing. If the host cannot measure this case, return no result. A host must handle verifier errors without blocking ordinary work.

The first accepted comparison upgrades an opted-in v5 store to v6, v8 to v9 or v11 to v12. Older readers reject this layout. Keep a compatible reader after withdrawal. Store only the source reference, three digests, dispute flag and check time. Expiration and invalidation follow the candidate. If the failed method already succeeds, the fix fails, or a different method competes for the same normalized failure and signal, suspend matching proofs. A changed rule version or hint requires fresh successful measurements for the current rule to match. Retrying a success cannot clear a dispute. An incomplete measurement adds no proof.

A separate [recall](../../server/lessons/recall.ts) requires a live authorized task with its own current selection. Starting fresh returns no previous handoff. A valid query supplies exactly version 1, operation and symptom. Match both categories and the current trusted rule. Prefer proofs on the current commit. Return at most three distinct reviewed hints in stable order, marked untrusted. An invalid response becomes an empty list. Source prose, measurements and task identifiers never appear in the result.

The synthetic matrix exercises all 48 categories for one rule. It checks exact matching only. It cannot predict how often agents will report useful events, or how often the same category describes an unrelated problem in practice.

## Reuse after a commit

For example, an import may need every page. A documentation change leaves that fix useful. If the source later starts repeating rows across page boundaries, reading every page can double-count products. [The regression test](../../tests/unit/agents/recheck.test.ts) checks both cases through the lesson tools.

Only the trusted host can set `recheckOnRecall: true` on a reviewed rule. By default a rule still matches only its original commit. Enable replay only for a bounded, read-only measurement that works on the immutable Git revision in the target, independent of the writer's state. Keep the same measurement function during the request. Do not execute project scripts, use a moving branch name or assume the working files match the commit. Return no result when the comparison is unavailable. A rule change still requires a new rule version and independent proof.

1. [Match retained proofs](../../server/lessons/matches.ts) in a live, opted-in project. For older proofs require the same checkout and a reader checkpoint saved on the current commit. Skip withdrawn, corrected, disputed, expired or ambiguous evidence. A reminder cannot unlock a lesson.
2. Use remaining hint slots for at most three older comparisons, in stable remedy order. Try one source per remedy, most recently checked first. Require a [local Git ancestor](../../server/projects/ancestor.ts). A missing object, a sibling branch or a failed ancestry check cannot qualify. No path or file extension gets an automatic pass.
3. Outside the store transaction, [measure both methods](../../server/lessons/comparison.ts) with a fresh target bound to the reader's current project, checkout, task, checkpoint and commit. Require the earlier failure to reproduce and the proposed fix to match the independently known result. Recheck live authorization, selection, revision, catalog and retained evidence before returning the reviewed hint.

The comparison applies to one request. It never writes a new proof, clears a dispute, changes retention or extends a sharing approval. A failed replay withholds the hint on this request while leaving the earlier proof intact. The agent still needs to check the working changes and actual inputs. There is no record here of whether it used the advice.

## Shared client workflow

Codex Desktop, Codex CLI, Claude Code and Grok CLI receive the same [lesson instructions](../../server/mcp/lessons.ts) on an eligible connection. Select a task from a complete offer and wait for confirmation. On a saved task, look up a clear operation and symptom before investigating, including on read-only questions. Only save meaningful progress. A checked fix can be reported after saving. Each client still needs its own verified connection and permission. Cursor and Grok Build keep the explicit review path.

The [test inventory guidance](../../AGENTS.md#committed-test-inventory) is available to a chat with no task access. Its source is the repository's [test script](../../package.json). Following this guidance alone provides no evidence of a private lookup or a returned hint.

## What happened after a lookup?

A call to `recall_lessons` shows that an agent tried a lookup. In a completed eligible observation, `consulted` counts a valid lookup for the measured operation and symptom. A different pair can leave that counter at zero. `matched` also requires the verified hint as the sole result. Neither counter establishes that the agent applied the hint.

The optional [host evaluation](../../server/lessons/evaluation/attempt.ts) separates four questions. Did the agent ask about the problem? Did Project Memory return the matching local hint? Did the host observe the recommended method? Did the submitted answer pass an independent check? Other references remain available. An agent might already know the method or learn it elsewhere.

For example, the [disposable import test](../../tests/unit/agents/outcomes.test.ts) has pages with six and five items. Checking both and submitting 12 demonstrates the method with a wrong answer. Checking the first page twice and submitting 11 gives a right answer without evidence of both checks. No claim about causality follows from either result.

### Trusted host procedure

1. Create [totals](../../server/lessons/evaluation/totals.ts) for one project and reviewed rule. Use a stable measurement function. After a verified task has a checkpoint on the current commit, call the [connection's](../../server/agents/connection.ts) internal `observe(peer, totals, probe)` before the first recall. Only the trusted launcher sees these controls. A shared catalog, duplicate rule, multiple possible sources or self-recall prevents attribution. A lookup with no local proof can still count as a consultation.
2. Keep one fresh frozen identity for the immutable test input. The probe must return that same identity from `input()` while the data is current and change it if the data changes. Use a separate probe for each attempt. The host owns dataset integrity and must supply bounded, synchronous checks. Only an actual matching recall reply counts as a return. An older proof still needs the usual fresh comparison.
3. When the method is complete, call `method()` once. Its trusted witness must independently check the recipient’s actions and return the exact sample it received on success. At the first official submission call `finish()` once. The grader returns its fresh sample and independent expected and actual safe integers. A missing or malformed grade is unknown. A thrown check, invalid binding or lost proof leaves the attempt unresolved. Never wrap a model's claim as evidence.
4. Read the in-memory totals. Started minus completed counts unresolved attempts. Consultation and matching return count once per completed attempt, even on retries. Each completed result is correct, incorrect or unknown within one row below.

| Row | Evidence |
| --- | --- |
| `afterReturn` | The host observed the method after the matching return. |
| `beforeReturn` | It observed the method before the matching return. |
| `withoutReturn` | It observed the method without a matching return. |
| `returnOnly` | The hint was returned and the method was unobserved. |
| `neither` | No matching return or method was observed. |

One connection can start one attempt. Release the controls and probe with the task. Drop the totals when the evaluation ends. No task history, hint text or examples enter the counters. No reporting tool, durable feedback, ranking change, automatic correction or sharing approval follows. The [architecture diagram](architecture.md#how-a-lesson-gets-back-to-an-agent) shows the separate host path.

### Supervised CLI pilot

Use this path to ask whether a client looked up a specific problem and received a matching hint. The launcher owns the client and the end of the observation window. It runs outside the checkout. Starting the ordinary CLI or adding instructions alone does not connect a chat.

1. Obtain permission for the exact checkout and client. Use a separate private home with filtered activity off. Grant only the chosen provider and enable project learning explicitly. Supervise one fresh primary chat per launch. Verify its identity, private channel, checkout and lifecycle on every request. Withhold access when the host cannot distinguish a worker or another chat. Leave unrelated clients and their settings alone.
2. Supply a reviewed local rule through the verified connection. For a task with a known signal, create its totals and wrap the connection once with [consultation(link, peer, counts)](../../server/agents/consultation.ts). Route this peer’s MCP messages through the returned request function. Never inject a choice, save or lookup. For a control with one unrelated title, check that no earlier body is returned.
3. The autosave tool advertises the note limit. Use short lines of at most 500 UTF-16 code units each, or 240 each for a lesson’s failure, decision and verification. The server also checks privacy and normalization. A successful continuation or save lets the existing evaluation check eligibility. A fresh selection alone cannot start an attempt. For a read-only check, have the supervisor call finish when the answer is complete and the connection is still live. A further successful save closes an open attempt, even after a lookup. Record such attempts as unresolved. Never delay a required save or let a client request certify completion. Completed attempts alone can overrepresent read-only work. Note which request first increased the started count. A window opened by a save covers only subsequent work. Zero consultations then means no matching lookup during that window. It says nothing about earlier work, including the work that produced the save. On a resumed older checkpoint a lookup before saving can prevent observation from starting at all. Count a miss only for a known opportunity inside a live window. If a chat never starts an attempt, record that gap separately from completed attempts with no consultation. Only a valid request for the chosen operation and symptom counts as a consultation. Check any delivered result independently.
4. Read the totals in the host. Method and grade remain unobserved here. Drop the counters, close the supervised processes, withdraw the grant, withdraw learning and disable the isolated project before removing the temporary store. Keep evidence private. Leave the checked-in task instructions in place. They confer no access. Repeat for another client only after the first path is verified.

The [synthetic tests](../../tests/unit/agents/consultation.test.ts) exercise this contract. A successful supervised trial cannot establish recall rates for ordinary unsupervised chats.

### Supervised Desktop pilot

Use the same private home, independent check and cleanup procedure as the [CLI pilot](#supervised-cli-pilot), with a separate `codex-desktop` grant. The supervisor must own an exclusive transport and independently verify the live peer, fresh app-created primary chat, checkout, model and completion. An app process can serve many chats. Never take the expected chat ID from the first tool call.

[desktopPilot](../../server/agents/codex/pilot.ts) checks the chat, session, launch trigger, model and single workspace on each MCP tool call. With an app-created chat, the first matching call pins the turn. An inconsistent call closes this route. These fields can change across client versions. Withhold the connection if the supervisor cannot verify the launch.

The [working agreement](../../AGENTS.md) asks Desktop to discover deferred tools and select a clearly named continuation even for a read-only check. Distinguish discovery, a title list, a confirmed selection and a matching lesson returned. Only the last shows delivery. The [offline checks](../../tests/unit/agents/codex/pilot.test.ts) include an unrelated lone title and changes in authority. A supervised first turn cannot establish what happens in an existing chat or later turns.

### Ordinary Desktop turns

An ordinary pilot needs independent evidence of a fresh user-created primary chat and a current user submission. The supervisor must know the native chat ID, checkout, provider and model before giving access. It must recognize the client’s ordinary source and trigger independently of the tool call being authorized. Withhold access for automation, ambiguous attribution or an unsupported client version.

Open the ordinary adapter only after the supervisor can supply `userTurn` in its launch verification result. The supported source is `user` and the trigger is `composer`. Obtain the current turn `id` independently from the app's active turn status. Never take approval from the incoming MCP request or read chat history. Each tool call must match the current ID. Discovery has no chat metadata and can refresh against the host's current approval. The adapter rejects a return to a previously observed turn after advancing. A missing approval during discovery or a tool call closes access.

A new turn keeps the task selected in this chat. A later problem can call `recall_lessons` against that saved checkpoint without a new save. A topic switch still closes memory. The optional counters cover a single eligible observation across the chat. To check a later request, introduce the measured problem only on that turn. Call `finish` while the host still attests the last turn and the peer is live. If task selection opened an eligible observation, an approved final turn with no tool calls can complete it with no consultation. Without an eligible task there is no observation to finish. A lost approval can leave the observation unresolved. Record refusals separately from skipped lookups. Terminate the peer on refusal or exit to retire its reservation.

The [offline tests](../../tests/unit/agents/codex/pilot.test.ts) use synthetic submissions. To verify the client, use an ordinary project chat, ask about a concrete problem without mentioning memory, and check the lookup separately from the answer. A tool-created chat or a connectivity check alone cannot establish ordinary recall.

### Hook and tool-call correlation

[correlate](../../server/agents/codex/correlation.ts) asks whether a trusted Codex `UserPromptSubmit` hook and one MCP tool call name the same primary user turn without a manually supplied chat link. It compares only the session and turn IDs, model, checkout, worker markers and the call's source and trigger. It never reads the prompt, tool arguments, history or a store. It writes nothing and opens no listener. The hook check reuses the [shared worker and automation markers](../../server/agents/automation.ts), the [workspace check](../../server/agents/workspace.ts) and the pilot's [turn check](../../server/agents/codex/pilot.ts).

Each report names one correlation result. `same-turn` means every compared identifier matches. `different-chat`, `different-turn` and `different-checkout` name the first mismatch. `worker-or-automation` means either side carries a delegation marker or a non-composer origin. `stale` means the hook is older than the window, one minute by default, or is in the future. `missing-hook` means no submission hook was observed. `unrecognized` covers malformed or inconsistent metadata. Every report sets `authorized: false` and returns the same list of missing evidence. Correlation never grants access.

The [Codex hooks reference](https://developers.openai.com/codex/hooks) documents `session_id`, `turn_id`, `cwd` and `model` on `UserPromptSubmit`. Worker hooks reuse the parent session ID, and tool hooks carry no agent ID. No hook field identifies a thread source or a turn trigger. Before permanent access, the supervisor needs evidence for each missing item:

- `submission-origin`: an attested signal that separates a composer submission from an automated or scheduled prompt in the same chat.
- `worker-attribution`: a signal that separates a worker from its parent when both share session and turn identifiers. The [offline tests](../../tests/unit/agents/codex/correlation.test.ts) show that an unmarked worker reusing those identifiers still correlates.
- `hook-provenance`: proof that the hook process and the MCP peer belong to the same live Desktop app and trusted hook configuration.
- `ordinary-client`: a temporary check against the installed Desktop client that records the client version, with cleanup confirmed.

The offline tests cover same and different chats, turns and checkouts, a linked worktree, worker and automation markers on both sides, stale, future and missing hooks, and malformed input. They also confirm that the disposable checkouts are unchanged. The installed Desktop client was not exercised here. Its hook payload, hook delivery in the app and automated prompts remain untested. **Rollout decision:** automatic private access stays off. The `userTurn` approval for [ordinary Desktop turns](#ordinary-desktop-turns) still requires an independent supervisor.

### Direct handoff demonstration

The Desktop demonstration and its launcher are retired. Use the [resume skill](../../skills/project-memory-resume/SKILL.md) to review a saved handoff and the [save skill](../../skills/project-memory-save/SKILL.md) to propose an update.

The [test fixture](../../tests/unit/agents/codex/resume-demo.ts) keeps the two fixed examples outside the shipping engine. It allows one preparation and one selection on the same connection within two minutes. Cancellation or a competing request closes the offer. The number helps match a window to a request. Neither the number nor the client labels establish identity. The examples provide no access to private tasks.

Run `node --test tests/unit/agents/codex/resume-*.test.ts` for the [selection checks](../../tests/unit/agents/codex/resume-demo.test.ts) and [stdio checks](../../tests/unit/agents/codex/resume-stdio.test.ts). They complete concurrent choices in reverse order, reuse IDs across connections, and exercise cancellation, expiry, replay and changed destinations. On one connection the [transport](../../server/agents/codex/resume-stdio.ts) reserves each request ID until the reply is written. If discovery delays a reply, the transport checks for cancellation, duplicate IDs and expiry again immediately before writing. It cannot retract bytes already sent to the stream or verify when the client displays them.

## What agents and the service each own

The optional AGENTS.md rule can remind an agent to report a failed approach only after trying a different resolution and checking the result. It should skip speculation, greetings and routine successes. A model can miss a trigger. It cannot select a repository, verify its own report or authorize sharing. The service must derive identity and scope from an authorized connection and check opt-in before any use.

A report is a private candidate. Before reuse, require independently observed evidence tied to the claim, task, checkout and revision. Keep source details private. Only a separately filtered summary may reach an authorized task after binding. Treat it as untrusted context. A conflict or stale source suspends reuse.

Reusing guidance across projects requires local human approval of the exact sanitized text, version and destinations. Keep that approval at the source. Check it on each read and withhold the lesson when the source is unavailable. Revocation, correction and forgetting must invalidate downstream access. No automatic publication to Brain is part of this design.

## Human approval across projects

These are internal operations for a trusted local host. They add no installation, instructions, user interface or command. The host supplies the original retained source, its reviewed rule and a separate sanitized general sentence of at most 160 UTF-16 code units. The sentence must differ from each original claim field and the local hint. Text filters cannot guarantee confidentiality or accuracy. A person must check the actual proposed wording for private facts and misleading advice.

For each recipient, [show the operator](../../server/lessons/sharing/review.ts) both checkout paths, the exact source proof reference, the operation and symptom, the general sentence and its version. Obtain an explicit decision through a trusted local interface. Do not accept confirmation from a client, model or saved content. Each confirmation lasts less than two minutes. The callback runs outside store transactions. Check the proof, repositories, consent periods and decision state again before accepting. A competing decision cancels an older open review. The approval covers only the selected destination and exact text, rule, source proof and version. A replacement removes the prior approval for that pair.

Only the source upgrades from v6 to v7, v9 to v10 or v12 to v13 on approval or revocation. Keep a compatible reader even after withdrawing. The source stores the proof reference, receiving project identifier, decision stamp and approval digest. Up to 20 destinations may be approved per retained source. The trusted host must resupply the exact proposal. This adds no destination index, copy or history entry. [Each read](../../server/lessons/sharing/read.ts) checks both projects and the recipient’s active authorization and saved task. A missing or changed source, stale proof, incompatible store, wrong signal or withdrawn permission produces no hint. A busy store can also withhold guidance.

Revocation requires only the original store, proof reference and destination identifier. A changed or removed proof drops its approvals. Re-enabling the receiving project creates a new consent period, so prior approvals no longer match. They may remain inert at the source until revocation, replacement or expiry. Withdrawing access cannot recall information already given to a chat. No private content or general lesson is sent to Brain.
