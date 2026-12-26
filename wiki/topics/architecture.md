# Project Memory architecture

Purple marks MCP calls. Blue marks an entry point or source. Amber marks a check or decision. Green marks scoped data or storage. See the [client guide](./client-setup.md) for setup and limits.

```mermaid
flowchart TB
    client["Configured agent"] <-->|Calls and replies| mcp["MCP over stdio<br/>mcp SESSION"]
    mcp --> bound["Explicit session<br/>One named task"]
    manual["Direct CLI command"] -->|No MCP| bound
    ide["Cursor or Grok Build"] -->|Local skill, no MCP| review["Local IDE review<br/>You choose and approve"]
    desktop["Explicit Codex Desktop skill"] <-->|One MCP request pair| send["Review on Mac<br/>Send once"]
    send -->|One approved handoff| scope
    desktop <-->|Separate save request pair| save["Review on Mac<br/>Save or Create"]
    save -->|One approved replacement| scope
    host["Verified chat host<br/>Internal only"] <-->|Calls and replies| chat["Private MCP tools<br/>Optional lessons"]
    chat --> offer["Authorized titles<br/>Resume or start fresh"]
    hooks["Client hooks"] --> filter["Check policy<br/>Filter activity"]

    offer -->|Confirmed choice| scope["Scoped handoff<br/>One checkout and task"]
    review -->|Local consent| scope
    bound -->|Session key| scope
    filter -->|Activity only| db[("Private SQLite<br/>One per repository")]
    scope <-->|Read or save| db
    facts["Reviewed baseline"] -->|Project facts| db
    db -->|Read only| app["Mac dashboard"]
    viewer["Paired viewer"] <-->|Permitted records| db

    classDef entry fill:#eaf2ff,stroke:#39669c,color:#102f54
    classDef guarded fill:#fff4dc,stroke:#ae711a,color:#553509
    classDef local fill:#e1f6f0,stroke:#237c69,color:#0e463a
    classDef protocol fill:#efe7ff,stroke:#7651b6,color:#351865,stroke-width:2px
    class mcp,chat,send,save protocol
    class hooks,client,manual,ide,host,viewer,facts,desktop,app entry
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
| `desktop-resume --isolated` | [Manual Desktop export](#review-one-saved-handoff-in-codex-desktop) offers only `prepare_resume` and `resume_saved`. The list and preview stay on the Mac. |
| `desktop-save --isolated` | [Explicit Desktop save](#save-a-handoff-in-codex-desktop) offers only `prepare_save` and `propose_save`. The Mac operator selects the task and approves one complete update. |
| `desktop-progress --isolated` | [Private Desktop progress](#draft-progress-during-ordinary-desktop-work) offers only `prepare_progress`, `start_progress`, `draft_progress` and `stop_progress`. One local approval allows private drafts on that connection and grants no further read, claim or replacement access. |
| Internal verified connection | The [host](../../server/agents/connection.ts) uses the same MCP responder with `list_tasks`, `choose_task`, `autosave` and `close_memory`. Only eligible connections can add [lesson tools](../../server/mcp/lessons.ts). |
| Shared desktop signal | [This responder](../../server/agents/cursor/signal.ts) exposes only `list_tasks` and returns an incomplete result. It has no store. |

Direct CLI commands such as `preview`, event hooks, the local `/project-memory` review skill and the [paired viewer](../../server/viewer/serve.ts) each use their own path outside MCP.

## Rehearse store recovery

Run `node --disable-warning=ExperimentalWarning --test --test-concurrency=1 'tests/unit/store/rehearsal/*.test.ts'` with Node 24.14 or newer. This is a disposable test for storage changes. It provides no recovery command for a real installation.

1. The [fixture](../../tests/unit/store/rehearsal/fixture.ts) finishes all saves and closes the synthetic sessions. The [inventory](../../tests/unit/store/rehearsal/inventory.ts) checks the four project databases, installation roster and Desktop queue. An outstanding writer, unresolved journal or incompatible catalog stops capture.
2. Hold writer reservations while awaiting [SQLite backups](../../tests/unit/store/rehearsal/generation.ts) into fresh files. Publish the manifest last. Keep that generation untouched. Require its original in-process handle and matching sources. Stop on a missing or mixed file, a replacement, a later save or a revocation. Do not overwrite a newer state or reuse an interrupted destination.
3. Restore to a separate temporary location. [Compare records](../../tests/unit/store/rehearsal/preservation.test.ts) before expiry or reconciliation can remove pending copies. Verify the approved handoff, proposed changes, private lessons, proof and sharing references, approval history and expiry boundaries. The [layout check](../../tests/unit/store/rehearsal/layouts.test.ts) covers four original catalogs, version 3 and three draft states for each version from 4 through 13. Versions 8 through 13 also support the optional [origin tables](../../server/store/origin.ts) with each draft state, bringing the total to 53. Update the matrix with each supported layout.
4. Keep restored data isolated. Physical identity checks reject copied installation approvals. Copied handoff grants can still match a fresh connection. [Withdraw those grants](../../tests/unit/store/rehearsal/task-approval.ts) on the working copy before opening a new session. Moving the databases alone can leave a historical share eligible. Withdraw historical shares on the working copy before reapproving recipient readers. Confirm sharing separately. [Set aside the copied roster and queue](../../tests/unit/store/rehearsal/authority.test.ts) in the fixture, reconcile orphaned writers and require fresh approval. Check stale senders after revocation and test later writes on the working copy. Never rewrite an approval seal.

The [origin reader](../../server/lessons/inbox/origin.ts) checks the link between a scoped card and its saved token. The [saved card projection](../../server/lessons/inbox/saved.ts) checks that token against the correct origin. Only [opening the card](../../server/agents/lesson-inspection.ts) can send the receipt to the native panel. A reviewed save keeps its old representation. Only a reported write installs the extension, without changing the version or permissions.

Run the [predecessor check](../../tests/mac/origin-predecessor.mjs) with Node and one verified app copy as its argument. Repeat with a clean build of `c09095f` and an independently identified earlier installation snapshot. Require all 18 legacy controls to open and all 18 extended catalogs to be refused without writes. To check [packaged private wording](../../tests/mac/private-lesson-privacy.mjs), run the script by absolute path with bundled Node from the bundle’s engine directory. Use disposable data only. Before rolling back an engine after a format change, isolate any extended stores. Keep a compatible reader or recover a complete pre-change generation in isolation. Never drop tables to force a downgrade.

For rollback, revert the rehearsal and its notes together. It makes no change to the shipped schema, reader or grants. This same-run comparison requires intact synthetic sources and cannot recover a lost disk.

## Installation roster compatibility

The [installation roster](../../server/store/proposal-roster.ts) binds a checksum to the physical directory and file. [Registration validation](../../server/projects/proposal-registry.ts) accepts canonical legacy arrays and a version 1 object containing the same registrations. Status and inspection leave existing bytes unchanged. The [enrollment operation](../../server/projects/proposal-enrollment.ts) publishes version 1 under the installation reservation. A new empty roster uses the legacy empty array until publication. Unknown versions and extra fields stop the operation. A published roster cannot revert to an array.

[Confirmed writers](../../server/projects/confirmed-writers.ts), the [sender](../../server/lessons/inbox/sender.ts) and [independent measurement](../../server/lessons/inbox/measurement.ts) use the same validated registrations. Reading either format grants no new access. A failed publication can leave an incomplete enrollment. Inspect and reconcile the affected writer before approving it again.

Run the [older reader check](../../tests/mac/roster-predecessor.mjs) with Node and a verified predecessor app path. It checks a populated legacy roster and refusal of the versioned body on the same synthetic installation. Before a rollout, qualify every reader that shares the installation. Older readers lose access on the first versioned publication. To roll back, stop further publications and retain a compatible reader. Never rewrite the body manually or reinstate a withdrawn approval from a backup.

### Terminal intake and automatic retention

An approved terminal writer can have a separate [intake record](../../server/projects/writer-approval.ts) in version 1. Its absence preserves review-first behavior and grants no automatic retention. [Pause and resume](../../server/projects/terminal-pause.ts) require the current operator preview. Each transition rotates the generation. The [sender](../../server/lessons/inbox/sender.ts) checks it when connecting and again for delivery under the installation reservation. A paused writer cannot submit drafts. Existing drafts keep their original expiry and writer stamp. Independent inventory recall, local review, Desktop staging and task learning retain their own rules. Withdrawal deletes learning data and must never be used to pause.

[Retention authorization](../../server/lessons/inbox/retention.ts) requires an authenticated terminal and an active group matching the writer and generation. The internal operation checks the project, membership and sender during reservation and again before commit. A primary-only decision needs independent proof. An excluded process or Desktop sibling cannot qualify. [Report delivery](../../server/lessons/inbox/report-delivery.ts) reads published membership from the installation. Sender proof and eligibility are injected. The existing clients have no retention endpoint or operator control.

[Selection](../../server/projects/retention-selection.ts) records the confirmed targets, pending batch and active members separately. Each confirmation invalidates the preceding activation token. The operator can reconfirm a smaller batch while a held member remains inactive. [Target checks](../../server/projects/retention-targets.ts) hold project read reservations through one installation commit. A withdrawn pending writer cancels the whole pending batch. Earlier valid groups retain their authority.

The [internal report](../../server/lessons/inbox/report.ts) accepts five filtered fields without creating a task. It checks saved originals, applicable dismissals, pending suggestions and saved edits before enforcing capacity. It installs the first inbox, writer rows, card and origin in one transaction. Forget removes an automatic report and its receipt and leaves a scoped digest for 30 days to suppress retries. Withdrawing learning clears the digest. Reviewed saves keep their existing Forget behavior.

Run the [group predecessor check](../../tests/mac/roster-predecessor.mjs) with the intake-aware predecessor and `--intake`. It must accept plain intake and refuse pending and active groups. Keep a compatible reader and the complete installation if reverting after publication.

Run the [predecessor check](../../tests/mac/roster-predecessor.mjs) with the previous version 1 app path followed by `--writer-only`. A reader without intake support must refuse these records. Keep intake disabled if checks fail. Retain the compatible reader and the roster including denials. Never strip a pause to make an older build work.

## Read data for the Mac app

The local `dashboard` command reads one JSON request on standard input. For detail reads it checks the selected [checkout](../../server/projects/identity.ts) and enabled database on every read. Separate checkout and revision identifiers let the app reject mismatched results from different folders. A source-specific comparison protects detail reads. Errors contain no paths or stored text.

Saved task titles and [client permissions](../../server/projects/grants.ts) require an isolated source. Selecting a title rechecks the [complete list](../../server/sessions/selected.ts) before returning the current handoff. [Recent client activity](../../server/retrieval/client-activity.ts) belongs to the selected checkout. A permission or a past event cannot establish a live connection. Codex observations can come from more than one launcher.

The [project timeline](../../server/retrieval/project.ts) includes retained activity across worktrees. The dashboard filters expired events without deleting them and keeps older checkpoints. [Daily counts](../../server/viewer/activity.ts) cover saved prompts and skipped events for 30 local days. Total skips are cumulative. Older stores may lack individual sections. Use ordinary Project Memory operations for maintenance or recovery.

The [Mac window](../../scripts/mac/dashboard/Native/Dashboard.swift) starts without a selected checkout. Its [bridge](../../scripts/mac/dashboard/Native/Bridge.swift) keeps folder paths in native memory and accepts commands only from the bundled main page. The [reader](../../scripts/mac/dashboard/Native/Reader.swift) starts a short-lived copy of the packaged engine. Changing projects or sources cancels old reads. Close project to discard the selection. The separate approval window still owns consent.

The [project detail view](../../scripts/mac/dashboard/Web/project-detail.js) opens the selected aggregate from the current comparison or sidebar snapshot. Duplicate names never resolve to a checkout. The project matrix keeps its client columns. Grouping by client puts every project with recorded events in its own visible row. [Window history](../../scripts/mac/dashboard/Web/journey.js) restores destinations within a selection. [Native swipe handling](../../scripts/mac/dashboard/Native/NavigationWindow.swift) uses AppKit gesture progress and respects modal review. Project changes clear history.

Open **Desktop drafts** in the sidebar for unassigned suggestions. The [native list](../../scripts/mac/dashboard/Native/UnassignedPage.swift) distinguishes missing setup, no approved checkouts, a readable empty queue, withheld entries and read failures. The page does not learn the contents or setup state. **Lessons** lists remembered folders and verified counts. Confirm a remembered checkout or select the Git and saved tasks folders before reading private lessons. Capture alone cannot enroll a client.

The [window list](../../scripts/mac/dashboard/Native/WindowProjects.swift) requests a [read-only overview](../../server/viewer/capture-overview.ts) on launch and refresh. The default activity folder supplies one row per enabled project with event capture on, including projects with zero events. The overview returns names and aggregates only. It cannot select a checkout or restore saved access. Unreadable sources trigger a warning. The [Projects table](../../scripts/mac/dashboard/Web/projects.js) shows retained events across worktrees and all-time skips. The [Connections table](../../scripts/mac/dashboard/Web/matrix.js) compares prompts, tool calls and turn ends across those same worktrees. Custom activity folders appear separately for this window only. Their Connections rows cover the selected checkouts. Closing a checkout clears its custom entry. A clock marks a last event at least 24 hours old when refreshed. Missing folders do not count as zero. Open **Client access** for the selected project’s permissions and lesson diagnostics.

[Mac navigation](../journal/2026-12-21-smooth-navigation.md) highlights the requested screen immediately. Only the latest request can display its result. The dark dashboard discards private text and controls before each read. New results fade in without moving vertically. Reduce Motion skips the animations.

For a [slow read](../journal/2026-12-21-loading-cube.md), the main pane shows a cube and a short description after 180 milliseconds. The current request owns the timer. Folder selection and installation checks have their own feedback.

### Build the Mac window

Use Apple silicon, macOS 15 or later and the Xcode command line tools. Start from a clean commit with Node 24.14 or later and pnpm 12.26.0. Run `pnpm install --frozen-lockfile` first so the production packages are cached. Download the [official Darwin arm64 archive](https://nodejs.org/dist/v24.14.0/node-v24.14.0-darwin-arm64.tar.gz). The build checks the pinned SHA-256, stages only the production packages and signs the helper before signing the app.

```sh
out="$(mktemp -d)"
scripts/mac/build-dashboard.sh "$HOME/Downloads/node-v24.14.0-darwin-arm64.tar.gz" "$out/build"
node tests/mac/window.mjs "$out/build/Project Memory.app" "$out/screens"
```

The [window check](../../tests/mac/window.mjs) opens a test window and captures only that window. It needs screen capture permission. The build folder contains the app and a separate manifest. Signing is local and ad hoc. There is no Apple notarization or distribution certificate. Daily use requires no development checkout, external Node installation, Terminal window, Brain service or pairing key.

On **Projects**, choose a Git folder to open **Project settings**. Return there from the project menu. For **Saved tasks**, choose the separate folder used for reviewed saves. For **Activity**, choose a folder, explicitly reuse the saved tasks folder or choose the default activity location. A count of recipients is saved permission for that client. The last recorded event can remain after access ends. Refresh after a save and choose the title again. If the project was replaced, choose it again. Opening the app never enrolls a project.

### Inspect private lessons

Use **Lessons → For review** to review a suggestion in the [native editor](../../scripts/mac/dashboard/Native/LessonPanel.swift) inside the Mac window. **Saved** holds private saves. The local web page can display a summary and ask to open a position from the current page. The [native controller](../../scripts/mac/dashboard/Native/LessonReview.swift) owns the [selection](../../server/agents/lesson-selection.ts), original card references and decisions.

The [app](../../scripts/mac/dashboard/Native/LessonChannel.swift) starts the bundled [engine](../../server/agents/lesson-command.ts) on a private socket pair. The [host check](../../scripts/mac/dashboard/Native/LessonPeer.swift) checks the running code and exact bundle paths of the app and engine. The engine compares the peer’s identity across a fresh challenge and on each decision. The local signature identifies the same build and bundle. It cannot establish a publisher or protect against a modified installation, process injection, accessibility control or direct access to the underlying files.

The [review operation](../../server/agents/mac-review.ts) reads the original suggestion and releases the store before you edit. The [worker](../../server/agents/lesson-worker.ts) checks the selected file and permissions after it takes the write lock. Cancellation before acceptance rolls back the operation. An accepted choice can finish even if you leave the screen. The engine checks the exact group before changing it. If the reply is lost, refresh and check both lists before deciding again.

The internal [unassigned review](../../server/agents/unassigned-review.ts) has no client, command or dashboard entry point. A trusted host supplies the selected checkout and a current draft. The [transaction](../../server/store/lesson-transaction.ts) takes the project reservation after the installation reservation. [Writer validation](../../server/projects/confirmed-writers.ts) preserves existing approvals on the first save. The [confirmation](../../server/lessons/inbox/confirm.ts) checks the submitted and reviewed wording against pending and saved cards before inserting one private version. Any failed check rolls back the write and any inbox initialization.

Open **Saved tasks → Task reports** after choosing the project and its saved tasks folder. The [native bridge](../../scripts/mac/dashboard/Native/Bridge.swift) and [reply validator](../../scripts/mac/dashboard/Native/Lessons.swift) restrict the [screen](../../scripts/mac/dashboard/Web/lessons.js) to the selected checkout and folder. Compare the checkout name and the first 12 characters of the Git worktree identity with the corresponding prefix in paired Brain. These are display hints only. The reader still checks the full identity. A folder without lesson support shows **Private reports unsupported**. A folder with learning off can’t receive reports. A withheld count tells you how many reports couldn’t be shown safely.

[Repeated categories](../../scripts/mac/dashboard/Web/lesson-patterns.js) groups reports with the same operation and symptom for this checkout in the last 30 days. Withheld reports do not contribute. Two reports in the same category may have different causes or fixes. Filter the cards by operation or evidence without changing the summary or rereading a task.

The problem, fix and reported check come from a private report. Independent verification is a separate result on the recorded commit. A different commit can still have a useful earlier comparison. An approval count includes only retained records and can include approvals that no longer apply. It excludes replaced and revoked decisions. Confirm the current wording and destination separately before sharing.

For a [linked test file check](lessons.md#check-test-file-selection), the [private save](../../server/lessons/inbox/provenance.ts) binds the final card to its contributors and checkout. On open, [inspection](../../server/agents/lesson-inspection.ts) reads the installation approvals before the project and releases both databases before [comparing file selection](../../server/lessons/inventory/measure.ts). The [binding](../../server/lessons/inbox/measurement.ts) must still match after the comparison. Only the native [reader](../../scripts/mac/dashboard/Native/LessonMeasurement.swift) receives the result. Opening a saved lesson cannot record a task proof or publish advice.

### Stage a Desktop draft

[Tool discovery](../../server/mcp/proposal-protocol.ts) uses the advertised schema. In source, the host and worker [validate](../../server/lessons/validate.ts) with rules [compiled on first use](../../server/lessons/compile.ts). The [Mac build](../../scripts/mac/build-dashboard.sh) [prepares all five checks](../../scripts/mac/dashboard/compile-lessons.mjs) from the same contracts, [defers loading them until validation](../../scripts/mac/dashboard/packaged-lessons.mjs), packages the Unicode length helper and license, and tests [discovery](../../scripts/mac/dashboard/check-discovery.mjs) and [the engine](../../scripts/mac/dashboard/check-lessons.mjs) before and after signing. A listing alone cannot demonstrate that the agent saw the tool or submitted a draft.

The signed [Desktop launcher](../../scripts/mac/dashboard/Native/DesktopDraftClient.swift) verifies the running installation and its ancestry. The [stdio worker](../../server/agents/proposal-stream.ts) recognizes a [single eligible workspace](../../server/agents/codex/draft-workspace.ts) without passing the rest of the metadata to storage. The [admission check](../../server/lessons/desktop/admit.ts) pins the approved build, checkout and learning period. It takes a read snapshot of the project before reserving the [installation queue](../../server/store/desktop-queue.ts). Intake can write only to that queue.

[Native Lesson Sources](../../scripts/mac/dashboard/Native/DesktopSettings.swift) sends previewed changes through a separate authenticated channel to [Desktop enrollment](../../server/projects/desktop-enrollment.ts). [Clock recovery](../../server/retention/desktop.ts) runs under a queue-only lock. The [operator guide](lessons.md#codex-desktop-drafts) explains limits, withdrawal and expiry. Neither the CLI roster nor the WebKit bridge carries unassigned text.

### Review a Desktop draft

Select **Desktop drafts** in Lessons to expand the private strip under **For review**, even before choosing a checkout. Select it again to collapse the strip. The [For review page](../../scripts/mac/dashboard/Web/lesson-section.js) requests the [native list](../../scripts/mac/dashboard/Native/UnassignedReview.swift) using only the current generation and theme, even without a project. The [AppKit section](../../scripts/mac/dashboard/Native/UnassignedSection.swift) reserves the same space whether empty, populated or unavailable. The page receives no queue information. Both the app menu and Connections open the same native Lesson Sources controls. The authenticated [worker](../../server/agents/lesson-worker.ts) supplies [previews](../../server/lessons/desktop/preview.ts) and a fresh editor challenge for each [private decision](../../server/agents/desktop-review.ts). A change of page or Desktop build leaves the original draft eligible. A replacement, expiry, revocation or reset invalidates its binding.

When a Desktop draft needs a project, the native [confirmation](../../scripts/mac/dashboard/Native/UnassignedDestination.swift) checks the displayed folders for this review only. The worker accepts a confirmation with no destination fields and resolves the [original grant](../../server/agents/desktop-destination.ts). A fresh challenge unlocks editing. The dashboard selection stays unchanged. Conflicting bindings and unresolved saves still block a new save.

The [save operation](../../server/agents/unassigned-save.ts) reserves the installation first. A single [transaction](../../server/store/lesson-transaction.ts) opens the selected project as main and attaches the queue. It checks both files and the current approval group before [insertion](../../server/lessons/inbox/confirm.ts) and [retirement](../../server/lessons/desktop/retire.ts). Dismissal requires only the queue. [Recovery](../../server/agents/desktop-recovery.ts) can repeat an initial inspection of a validated pair. It never repeats a person's decision.

### Recall a committed test regression

The [native launcher](../../scripts/mac/dashboard/Native/main.swift) accepts a separate `--lesson-recall` mode. Only the [private join](../../scripts/mac/dashboard/Native/ProposalExchange.swift) can select it. [The session](../../server/agents/proposal-session.ts) binds the sender and dispatches either the existing write-only proposal operation or the read-only lookup. [MCP](../../server/mcp/proposal-protocol.ts) advertises just the selected tool. The client cannot switch modes. An ordinary submission receives the same receipt as before.

The initial CLI identity reply identifies the mode and client. It must arrive within five seconds. Only a direct Codex proposal then gives the host and client checks a shared six seconds before a ticket. The [control channel](../../server/agents/proposal-command.ts) continues reading the same reply after a receive timeout. It never replays the request. Once a ticket arrives, the existing 2.5-second write limit applies. Desktop joins, recall operations and Grok confirmation retain their own limits.

The [saved permission](lessons.md#recall-a-missed-node-test-pattern) is distinct from a check on open and task-linked recall. The [lookup](../../server/lessons/inbox/recall.ts) validates the approved checkout, registration, consent and original contributors. It releases both snapshots before [replaying the repair and current regression](../../server/lessons/inventory/recurrence.ts). A fresh read must still authorize the exact record and sender before the native reservation can permit a positive answer. The [reply](../../server/mcp/inventory-hint.ts) is a fixed string determined by one boolean. No lesson, identifier or repository content travels to the client.

### Monitor lesson changes

Keep Activity independent. For each checkout send `clientActivity` and `daily` with `source` set to `default` and the absolute checkout. Use the signed app’s `Contents/Helpers/node` to run `Contents/Resources/engine/server/cli.ts dashboard` with one JSON request on standard input, or use the same exported [dashboard](../../server/viewer/dashboard.ts). Keep older Activity builds working. Only use lesson counts after verifying the signed build against a reviewed action contract containing `lessonChangesV1`. Never infer support from version ordering or probe an uncertain build.

The operator must explicitly authorize one exact checkout and isolated saved folder. At authorization, use [monitorScope](../../server/viewer/monitor.ts) to pin their canonical directories, device, inode, birth time and Git project and tree in local authorization settings. Keep the pin separate from samples. Never derive it from Activity or regenerate it at poll time. Pass the previously approved source and scope to `sampleLessons` with the verified dashboard. A new commit in the same checkout permits continued comparison. A replacement directory, missing authorization or withdrawn consent clears comparison state. Start a new scope with empty state. A missing or uncertain build or authorization means unknown. Keep the monitor out of WebKit and the paired workspace.

For example, an authorized first sample uses the following request with canonical paths.

```json
{"action":"lessonChangesV1","source":"/example/Saved Tasks","checkout":"/example/Projects/demo"}
```

Only the next sample may include `since`, the previous successful sample time in milliseconds. A successful [aggregate](../../server/lessons/changes.ts) contains only `ok` and `summary`. The summary contains `sampledAt`, `newReports`, `newChecks` and `disputedTotal`. Missing comparison time, non-advancing time or learning reopened at or after that time yields null change counts. Establish a quiet baseline, including the disputed total. Layouts 5, 8 and 11 support reports before proofs exist. Layouts 6, 7, 9, 10, 12 and 13 also count valid independent task comparisons regardless of outcome. Opening a saved inventory check does not add a task comparison. A refused read returns only `ok` set to false and a closed `state`. Never substitute zeros.

Retain just the successful sample time and disputed total per authorized pair, plus an outage flag to avoid repeating a message. Keep the prior baseline through busy or recovery errors only while the same authorization holds. Recheck consent on recovery. Announce only positive changes or transitions in availability. New reports and checks count retained timestamps strictly after the previous sample through the current sample. A dispute may change without a newer check. Ignore decreases and expiry. Removals, replaced proofs and offsetting disputes may be missed. Writes sharing the previous sample timestamp may also be missed, as can writes stamped at or before that sample but committed afterward. These counts cannot establish lesson content, approval or delivery.

### Install Project Memory

Quit any running copy. From the same clean commit, use the build folder and manifest you just tested.

```sh
scripts/mac/install-dashboard.sh "$out/build"
```

In Finder, open **Applications → Project Memory**. In Alfred, search for **Project Memory** and check the path. If it is missing, check [Alfred’s search scope and indexing](https://www.alfredapp.com/help/troubleshooting/indexing/). Each launch starts without a selected checkout. The [dashboard](../../scripts/mac/dashboard/Web/navigation.js) opens on Projects. Open **Lessons** from the top navigation beside Projects and Connections. The [read-only directory](../../scripts/mac/dashboard/Web/lesson-directory.js) shows capture-enabled project names from the default activity folder. Filtering the list never selects a project. Choose a checkout and its saved tasks folder separately to view private lessons. The totals under the picker cover visible **For review** groups and **Saved** lessons across all pages of the open checkout. The [list read](../../server/agents/lesson-inspection.ts) counts both in one verified snapshot. Withheld rows and unassigned Desktop drafts stay separate. A dash means the count is unavailable. The page indicator counts only entries on this page. Names never link directory rows to a checkout. Switch between For review and Saved using the [in-page tabs](../../scripts/mac/dashboard/Web/segments.js). Cancel keeps the current screen. **Close project** in the project menu clears your selections and returns to Lessons. The app contains its own launcher in `Contents/MacOS`, Node in `Contents/Helpers` and the engine and web files in `Contents/Resources`. Install only a build you trust. The ad hoc signature checks integrity locally. The app runs without App Sandbox.

**Remember for counts** is optional in Lessons and Project settings. Confirm the Git and saved tasks folders once for each pair. The [private list](../../scripts/mac/dashboard/Native/LessonPairs.swift) on this Mac stores the two locations and identity checks. Projects and Lessons request [counts](../../server/agents/lesson-counts.ts) over the authenticated native channel on launch or when you revisit or refresh a view. Reads recheck checkout, folder, database and learning consent. No lesson text, counts or review references are saved in the list. A new commit is fine. If a folder moves, a database changes identity or learning is turned off and on, select and confirm the pair again. Select a project name in Lessons to confirm opening the folders for review. **Close project** leaves automatic counts on. Open **•••** beside a project for saved folder details and **Forget folders**. Forgetting removes the pair and closes it if active. Neither control changes capture, learning, client access or saved lessons.

The [installer](../../scripts/mac/install-dashboard.sh) checks the manifest and signature. An update requires the previous signed copy to match the owner’s record in `~/Library/Application Support/local.projectmemory.dashboard/installation.json`. It stages the new copy inside Applications, then [exchanges the two copies](../../scripts/mac/DashboardExchange.swift) and verifies both before updating the record. If installation stops, keep the record and the printed staging folder. Check the paths, owner and signatures against the original manifests. If anything is unfamiliar, leave it in place. Resolve a running app or permission issue before retrying. To uninstall, quit and move only the verified installed app and matching record to the Trash. Keep all project data.

### Preview client setup

The [capability list](../../server/agents/setup-capabilities.ts) describes available tools and events. It grants no permissions. Run `node scripts/client-setup.mjs` to check the README and [client guide](client-setup.md). Use `node scripts/client-setup.mjs --write` to regenerate their marked sections together. Review both diffs.

The [read-only preview](../../server/agents/setup-preview.ts) takes one client, an explicit candidate settings file and the selected checkout and saved-folder pairs. The preview accepts only Claude Code (`claude`) with a candidate named `.claude.json`, Codex Desktop (`codex-desktop`) with `config.toml`, or Codex CLI (`codex`) with `<profile>.config.toml` for the selected named profile. [Project selection](../../server/projects/setup-selection.ts) pins the checkout, commit, private saved folder and existing database identity without opening the database. The [file check](../../server/agents/configuration-identity.ts) requires a physical parent folder and records absence or fingerprints a single regular file up to 1 MiB. It exposes no settings contents.

Recheck the whole selection before reuse. If anything changes, request a fresh preview. The preview cannot prove which settings a running app uses. It makes no change to a client, saved folder or permission. For rollback, revert the preview, generator, tests and guide changes together. No registration or database needs restoration.

### Check an app

[Connections → Add client](client-setup.md#test-a-client-without-a-project) works without choosing a project. The [app list](../../scripts/mac/dashboard/Web/add-client.js) keeps compatibility information separate from the six recipients. For Terminal, WebKit only shows instructions. The operator runs the [Claude Code](../../scripts/mac/dashboard/check-claude.command), [Codex CLI](../../scripts/mac/dashboard/check-codex.command) or [Grok CLI](../../scripts/mac/dashboard/check-grok.command) check in Terminal.

The three checks use the same [temporary checkout, restricted tool list and cleanup](../../scripts/mac/dashboard/connection-sample.mjs). [Claude Code](../../scripts/mac/dashboard/check-claude.mjs) opens an interactive tool list. [Codex CLI](../../scripts/mac/dashboard/check-codex.mjs) accepts the signed npm releases 0.177.3 and 0.180.0 for this sample. It uses [local discovery](../../scripts/mac/dashboard/codex-discovery.mjs) without a chat, then checks again after removing its temporary configuration. [Grok CLI](../../scripts/mac/dashboard/check-grok.mjs) checks the connection and tool list in a separate temporary home. This cannot verify the Agents Window. None of the tests grant access to a task or change recording.

[Cursor and Grok Build](../../scripts/mac/dashboard/Native/CursorInstallation.swift) and [Codex Desktop](../../scripts/mac/dashboard/Native/CodexDesktopInstallation.swift) use the same [offline signature check](../../scripts/mac/dashboard/Native/SignedInstallation.swift). The [dashboard](../../scripts/mac/dashboard/Native/Dashboard.swift) registers a fixed check for each client. The [bridge](../../scripts/mac/dashboard/Native/Bridge.swift) accepts only the action and current view generation. It runs one check at a time off the main thread. Each checks the signed app in Applications and the requested launcher. The page receives only the installation result. It has no access to settings or project tools. This does not authorize a chat or run the separate demo.

### Inspect activity

The [connection status projection](../../server/projects/connection-status.ts) keeps registration, approval, reachability and lesson delivery separate. It accepts scoped evidence from a reader. A current grant and a matching receipt identify delivery by checkout, client, build and approval stamp. An empty result leaves delivery unconfirmed. Unavailable evidence stays unknown. This read-only rule does not grant access or change the dashboard.

The [native bridge](../../scripts/mac/dashboard/Native/ConnectionDiagnostics.swift) obtains builds locally and uses the [signed channel](../../server/agents/proposal-command.ts) for `connection-diagnostics`. Only a current generation with a bound checkout, revision and saved folder may receive status rows. The [project reader](../../server/projects/connection-diagnostics.ts) uses read-only project, roster and queue snapshots. It filters expired items in memory or in a read query. A missing source remains unknown. Renewing a build can preserve its writer stamp, so the reader reports pending presence separately and never treats those rows as a delivery receipt for the current build. No registration or live reachability probe runs here.

In **Client access → Lesson connections**, the [panel](../../scripts/mac/dashboard/Web/connection-diagnostics.js) waits for [navigation](../../scripts/mac/dashboard/Web/navigation.js) to bind the saved checkout before requesting the four signed rows. The rest of the screen remains usable. If a read fails or an earlier read is still running, choose **Refresh**. Check for the tool in the specific client. Shared activity and a pending draft cannot prove current delivery. Claude Desktop remains unqualified.

For a developer delivery check run `node --disable-warning=ExperimentalWarning tests/mac/lesson-delivery.mjs` with no arguments from the repository root. The [sample](../../tests/mac/lesson-delivery.mjs) uses two temporary projects and a synthetic sender. It rejects a changed build, then checks the exact repair in one inbox and an empty neighboring inbox. The [window fixture](../../tests/mac/ConnectionPanelCheck.swift) supplies display rows for layout checks. The [signed relay](../../tests/mac/ProposalRelayCheck.swift) separately exercises the production reader. None of these checks qualifies a live client.

**Connections** shows saved task permissions for six clients. Expand **Client health** for event counts, skipped events and last activity. Codex Desktop and CLI share one activity entry and have separate permissions. **View activity** opens project totals. Choose a worktree or task to see its timeline. A client badge opens only that client’s records for the task and worktree shown. The map shows five tasks per page and the timeline shows up to 25 records. Filter by event type or search within the selection. A search needs at least one letter or number. Clear the text to remove the search filter. Writes can change page boundaries. Refresh to start again. Daily counts cover all clients for the task, including days with only skipped events. **Project facts** shows which approved facts are current for this checkout.

The default activity location is `~/Library/Application Support/Project Memory/`. Use the existing private folder outside Git for reviewed saves. Keep both on a local disk outside sync folders. The [folder check](../../scripts/mac/dashboard/Native/Selection.swift) rejects remote volumes and items identified as iCloud content. It cannot identify all sync services. [SQLite relies on reliable file locking](https://www.sqlite.org/useovernet.html). Use a [consistent backup](https://www.sqlite.org/backup.html) and protect it like the original. Owner-only permissions on folders and databases do not encrypt the contents. [Application Support](https://developer.apple.com/documentation/foundation/using-the-file-system-effectively) contains persistent data. Never treat it as a cache.

## Review one saved handoff in Codex Desktop

For one voluntary transfer, invoke [`$project-memory-resume`](../../skills/project-memory-resume/SKILL.md) in a fresh project chat. Compare the six digits with the Mac window. Cancel if they differ, the number is missing or you did not start the review. Verify the checkout, click **Show tasks**, select one title and click **Preview**. Read the full text, including warnings. **Saved** shows the local date, time and time zone. **Send once** shares that text and a comparison code with the requesting chat and its model. The code checks a later proposed save against the reviewed version and chat. It grants no access. Cancel keeps it local. The entire review expires two minutes after preparation.

The [launcher](../../server/agents/codex/desktop-resume.ts) checks for the [local app process chain](../../server/agents/codex/desktop-host.ts) on macOS. The number, paths and client labels can catch mix-ups. They cannot authenticate a human or guarantee where a client displays a response. Use only a trusted local build, host, workspace and model. If several windows are asking or the recipient is unclear, cancel. This path relies on the person's explicit approval for this one export. It gives no ongoing access, task binding, automatic recall, claim or save.

The [request](../../server/agents/codex/resume-request.ts) pins the two calls to the same connection, checkout, chat, model and turn. After local consent, the [Mac review](../../server/agents/codex/resume-saved.ts) opens a temporary manual session and reads only the selected handoff. The [session](../../server/sessions/local-review.ts) rechecks the checkout, revision, enabled project, selection version, title and content at delivery and retires the reservation. A cancelled, stale or competing request returns no handoff. Already written bytes cannot be recalled. A shared connection can refuse a second request.

The [Mac presenter](../../scripts/mac/Review.swift) keeps each pending review above ordinary windows on the same desktop. You can click back into the chat to compare the request and type there. The same behavior applies to the local save review. Cancel before switching to unrelated work or sharing your screen if the preview includes sensitive information.

## Draft progress during ordinary Desktop work

This opt-in mode is separate from the one-time resume. In a fresh primary Codex Desktop project chat, explicitly invoke [`$project-memory-progress`](../../skills/project-memory-progress/SKILL.md). Compare the six digits, verify the checkout, select one existing task and review its text. **Send and allow drafts** sends the handoff to that chat and its model and allows private drafts for up to eight hours on this connection. Cancel on any mismatch. There is no supervised terminal or background review window.

On meaningful progress the agent submits a short, complete proposal through [the progress tools](../../server/agents/codex/progress-tools.ts). This depends on agent tool calls. Work since the last acknowledged draft may be lost. The [connection](../../server/agents/codex/progress.ts) requires a rotating receipt and rejects mismatched chats, models, workspaces and non-user turns. Metadata alone cannot authorize access. The [local writer](../../server/sessions/progress.ts) rechecks the checkout, task version and active local session. Later commits may produce new drafts. There is no permission to read again, claim, replace, publish or report a lesson.

Open Ask and choose **Drafts** for the task to review, dismiss or approve. A fresh reader sees the approved version. Stop drafting on a task change. A closed connection, missing receipt, conflict or expiry needs a fresh explicit start. Stopping leaves already committed drafts available locally for up to 30 days. Disabling the project removes them. A [partial index](../../server/store/drafts.ts) prevents earlier engines from misclassifying and deleting locally authorized drafts.

### Optional setup and rollback

Only use compatible engines with the same isolated private directory, outside the checkout. For a separately approved setup, expose the [explicit skill](../../skills/project-memory-progress/SKILL.md) and register a dedicated stdio server named `project_memory_progress` in the approved checkout. Use the same trusted Node binary, checkout working directory and `PROJECT_MEMORY_HOME` as the reviewed Desktop setup. Build the [Mac review window](#opt-in-test-setup-and-removal) in the same trusted source checkout used by the progress server. Pass the absolute path to this build's `server/cli.ts`, then `desktop-progress` and `--isolated`. Set `tool_timeout_sec` to 180 so `start_progress` has time for the two-minute local review. Restrict the server to `prepare_progress`, `start_progress`, `draft_progress` and `stop_progress`. Use a trusted host whose tool permissions support quiet submissions. A client can still impose its own confirmations. The regular resume and save servers remain unchanged.

To roll back, close the progress connection and remove that optional registration and skill. Review or dismiss pending proposals with a compatible build before switching engines. The local index disappears after the last Desktop proposal is removed. The [draft table](#follow-one-automatic-handoff) disappears when no proposals remain.

## Save a handoff in Codex Desktop

Invoke [`$project-memory-save`](../../skills/project-memory-save/SKILL.md) after meaningful progress. For an existing task, use the same chat that received the approved handoff. The skill carries the comparison code automatically. For a new task, explicitly request new work and check the proposed title.

Compare the six-digit number, check the checkout and click **Show tasks**. Choose the reviewed task or **Start new**. Check the previous and proposed text, removed fields, warnings and status. The [shared review text](../../server/agents/ask/text.ts) offers **Create** for new tasks and **Save** for updates with the same filtered next step and no omissions. A changed step shows both actions together and requires **Save and replace next step**. If prior details would disappear, the window names each omitted field and requires **Save and remove** even when the step also changes. Cancel if anything differs. Each attempt expires after two minutes. On a later turn another explicit save requires a fresh number, selection and approval.

The [proposal validator](../../server/agents/codex/save-proposal.ts) accepts the handoff fields together at the top level or together in `replacement`. Both forms require `next`. Mixing forms or placing a title, comparison or approval in the handoff object stops the request before review. Only the person at the Mac can choose a task and authorize a write.

The [request handler](../../server/agents/codex/save-request.ts) matches the two calls to one chat, model, turn and checkout. [Local review](../../server/agents/codex/save-review.ts) checks the comparison only after selection. A commit between attempts can raise a revision warning. A revision change during review cancels the attempt. The shared [transaction](../../server/sessions/local-review.ts) checks the current version or the full new-task catalog again before committing.

A confirmed response reports saved or unchanged and carries the next comparison. An invalid proposal is rejected before the Mac window opens. A closed review can have several causes. Only a confirmed local cancellation lets you revise an existing task using the prior comparison on a fresh turn. If the chat loses a reply, the write may have completed. Check with a fresh locally approved resume in a new chat before proposing another update. A conflicting call or a malformed frame ends the current attempt. A later turn can start a new one on a connected save server.

### Check window focus on macOS

With a local build, run this synthetic check from the repository root. It opens the presenter without connecting to a store or a chat.

```sh
printf '%s\n' '{"title":"Window check","message":"Synthetic review","action":"Preview","items":["Example task"]}' |
  "dist/Project Memory Review.app/Contents/MacOS/ProjectMemoryReview"
```

Click an overlapping ordinary editor window and type into a blank document. The editor should receive the keystrokes while the picker stays visible. Click **Cancel** in the picker and verify it disappears and prints `cancel`. Repeat with `"text":"Example note"` in place of `"items":["Example task"]` to check a text preview.

### Opt-in test setup and removal

Use an already enabled, owner-only isolated store outside Git with saved tasks in that checkout. The default store is excluded. Build the existing window from the trusted source checkout with `sh scripts/mac/build-review.sh`. A local operator must explicitly supply the skill directory and configure `project_memory_review` for only the intended project. Use the absolute Node executable directly with the absolute path to `server/cli.ts`, then `desktop-resume` and `--isolated`. Set the working directory to the checkout root, `PROJECT_MEMORY_HOME` to the isolated store and the server's [tool timeout](https://developers.openai.com/codex/config-reference/) to 150 seconds. A shell wrapper or unrecognized Desktop build fails the launch check if the command paths reported by `ps` (`comm`) differ from the expected chain. These launcher-supplied names (`argv[0]`) are a mix-up guard and cannot prove process identity.

For save, supply the tracked save skill and add a separate project-local `project_memory_save` server using the same executable, source, working directory and isolated home with `desktop-save --isolated`. Set `tool_timeout_sec` to 180 on both pilot servers to allow time for review. Use a disposable checkout and synthetic tasks to verify the installed client can resume and complete two separately approved saves on different turns. Confirm the final replacement in a fresh chat.

No setup runs automatically. To remove the integration, close the test host and remove the temporary skills and server entries including their environment and timeouts. Remove the local build if it was made only for the exercise. Keep the store. The [saved-task tests](../../tests/unit/agents/codex/resume-saved.test.ts) use disposable tasks and injected panel responses. The [fixed examples](lessons.md#direct-handoff-demonstration) have no store at all.

## Trace a request

[Git identity](../../server/projects/identity.ts) identifies the repository and checkout. Linked worktrees share a project database. Task access still depends on the checkout and binding. The [store](../../server/store/access.ts) checks the file and schema, runs expiry and executes the operation in a transaction. Only explicitly enabled projects accept task operations.

| Where the request starts | Follow the source | What the caller can do |
| --- | --- | --- |
| [Client hooks](./automatic.md) | [Dispatch](../../server/agents/hook.ts) → [bound session](../../server/sessions/operate.ts) or [automatic observation](../../server/sessions/automatic.ts) → [filter](../../server/capture/observe.ts) | [Worker and automation markers](../../server/agents/automation.ts) are refused first. `hook` requires an active session key. `auto-hook` checks the interactive checkout, native conversation and event policy. Both observation paths require filtered-event capture to be enabled. Accepted activity is saved as summaries, and rejected payloads never become searchable records. Observation grants no task access. |
| Explicit session | [Dispatch](../../server/cli.ts) → [check the binding](../../server/sessions/bind.ts) → [route the operation](../../server/sessions/operate.ts) | An explicit session targets one named task. Preview leaves a record available. [Claim](../../server/handoffs/claim.ts) is a separate operation. An ordinary `checkpoint` adds history without changing the current handoff selection. In the [isolated terminal](./manual-handoffs.md), an operator-approved `resume` reads the selected checkpoint, and each supervised `save` attempt [requires a fresh resume and fresh operator approval](../../server/sessions/manual.ts) plus a matching selection version. |
| [Cursor or Grok Build](./ask-me.md) | [Review panel](../../server/agents/ask/review.ts) → [local operator](../../server/sessions/operator.ts) | The person chooses the task, controls copying and approves any replacement. A shared editor connection cannot receive private notes through this flow. |
| Verified chat host | [Check the connection](../../server/agents/connection.ts) → [enforce chat state](../../server/sessions/conversation.ts) | This internal path needs independent host verification and a [grant](../../server/projects/grants.ts). The [instruction](./first-message.md) alone cannot enable it. |
| Lesson monitor | [Authorized caller](../../server/viewer/monitor.ts) → [dashboard](../../server/viewer/dashboard.ts) → [aggregate](../../server/lessons/changes.ts) | The trusted caller checks the authorized directories. The saved-only response omits prose, identifiers and permission history. |
| Mac dashboard | [Local requests](../../server/viewer/dashboard.ts) → [read-only store](../../server/store/read.ts) | The overview reads default capture summaries. Detail reads require a selected checkout and source. This path has no maintenance, pairing, enrollment or write operations. |
| Mac inbox | [List or open](../../server/agents/lesson-command.ts) → [native decision](../../scripts/mac/dashboard/Native/LessonPanel.swift) → [decision](../../server/lessons/inbox/decide.ts) | The selected saved folder and checkout bound each offer. A private save alone grants no verification, recall or sharing rights. The [separate hint option](lessons.md#recall-a-missed-node-test-pattern) permits only a fixed response to the named contributors. |
| Paired lessons | [Read-only discovery](../../server/viewer/projects.ts) → [checkout selection](../../server/viewer/lessons.ts) → [retained reports](../../server/lessons/retained.ts) | A paired caller with an opted-in project selects one tree from the retained reports. The companion checks its current identity and returns categories, client, evidence, times and commit match. The Mac app keeps the report text and approval counts local. |
| Paired viewer | [Project requests](../../server/viewer/request.ts) → [task controls](../../server/viewer/selected-task.ts) | The person can browse permitted records and manage individual checkpoints. General project browsing excludes handoffs from verified chat connections. Filtered hook activity has its own timeline. |

Of the two hook paths, only `auto-hook` can return [baseline context](../../server/baseline/context.ts) at startup or on an eligible Claude Code or Codex `UserPromptSubmit`. It supplies current [reviewed facts](./baseline.md) once per distinct context for that checkout, client and conversation.

For an explicitly configured Desktop observer, [an edit reminder](../../server/agents/codex/draft-reminder.ts) can return fixed additional context after a recorded patch. The [claim](../../server/sessions/claim-reminder.ts) runs inside the observation transaction. One digest per checkout, client, session and turn expires with other deliveries. A recoverable claim failure preserves activity. Only a committed result reaches the client. If the client misses that reply, the observer does not retry. The hook never opens the draft queue or grants access. See [setup and rollback](./automatic.md#optional-desktop-draft-reminder).

## Follow one automatic handoff

This path is internal. A normal client installation cannot enable it.

1. **Choose.** [Offer](../../server/sessions/offer.ts) only authorized titles. When the request is ambiguous, ask before reading. [Choosing](../../server/sessions/choose.ts) a continuation binds the chat before reading one handoff. Choosing new work returns no note, even if exactly one task exists.
2. **Save.** [Autosave](../../server/sessions/autosave.ts) checks the last receipt. New work gets an identity at its first save. [Save](../../server/handoffs/save.ts) compares the observed version and commits the checkpoint and current selection together. A changed automatic replacement returns `reviewRequired` without advancing the checkpoint or refreshing its evidence. It returns `drafted: true` when [private staging](../../server/handoffs/drafts.ts) retains the proposal and `drafted: false` when capacity prevents retention. Only [local review](../../server/sessions/local-review.ts) can authorize that replacement from these interfaces. A conflict stops the update. Use a fresh authorized chat to reconcile. Close memory on a topic switch.

3. **Recover.** Open Ask and choose **Drafts** beside the task. [Local review](../../server/sessions/pending.ts) loads a filtered proposal only after selection. Compare it with the approved handoff, then confirm replacement, cancel to keep both, or choose dismissal. Only the exact version shown can be approved. Another approval leaves older proposals available for inspection or dismissal. A different checkout revision calls for another evidence check.

[Draft storage](../../server/store/drafts.ts) is separate from task history, search and lessons. It keeps distinct proposals, including competing writers, and consolidates identical repeats by the same writer on the same revision and version. At 40 per task it declines new drafts without eviction and returns `drafted: false`. Drafts expire after 30 days on access. Withdrawing the writer grant, disabling the project, forgetting the source or clearing the selection removes affected drafts. The optional table is created on first use and dropped when empty. Older engines refuse a store while this extension is present. Keep all clients on a compatible engine for the same store and review or dismiss drafts before downgrade.

A trusted launcher can route a verified connection through the [consultation adapter](../../server/agents/consultation.ts). It observes a single preselected signal after a real checkpoint and leaves the MCP reply intact. The [pilot procedure](lessons.md#supervised-cli-pilot) requires a separate host decision about when the work is complete. No client configuration or grants are installed.

For a [supervised Codex Desktop chat](lessons.md#supervised-desktop-pilot), the host supplies the approved peer, chat and model to [desktopPilot](../../server/agents/codex/pilot.ts). An app-created chat is limited to its first turn. For an ordinary chat the supervisor must also attest each [user submission](lessons.md#ordinary-desktop-turns) independently. The adapter compares each MCP tool call with that approval before dispatch. Later turns reuse the same task binding. Discovery alone cannot select a task. No ordinary chats are enrolled by default. The [hook correlation diagnostic](lessons.md#hook-and-tool-call-correlation) reports whether a hook and a tool call name the same turn. It never grants access.

The [Codex terminal adapter](../../server/agents/codex/terminal.ts) prepares the learning tool contract only for an existing grant and learning consent. A trusted supervisor must launch its own child, exclusively own the private pipe, independently authorize verified foreground user input, verify the primary thread, independently bind the returned thread ID and active turn, and enforce the OpenAI provider. The supervisor must enforce timeouts, bound the stream before buffering, consume all other RPC messages and reject unsupported requests before passing one complete `item/tool/call` line to the adapter. It must call `end` on every turn outcome, close the adapter and terminate the child on error or shutdown. The [translator](../../server/agents/codex/dynamic-tools.ts) checks the admitted thread, turn and both request identifiers before it dispatches a tool. No hook, ordinary CLI session or Desktop chat receives access from this adapter alone.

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
- **Draft.** A trusted local caller can pass an untrusted proposal to the in-memory [draft check](../../server/lessons/draft.ts) with the project, checkout, full revision and learning generation it already holds. Only the exact version, operation, symptom, problem, fix and check fields are accepted. Proxies and accessors are refused before any handler runs. [Display text](../../server/lessons/narrative.ts) refuses controls and hidden characters, then normalizes spacing and passes the existing lesson privacy checks while keeping capitals. Placeholders, an unsubstantive check, equivalent fields and overrides are refused without echo. A valid proposal yields a private, unverified card and a separate scoped duplicate key. It stores nothing, grants no task access and is never derived from activity labels.
- **Inbox.** A separate [submission](../../server/lessons/inbox/submit.ts) requires an existing saved folder, live project consent and a [proposal writer](../../server/projects/proposal-writers.ts). The first accepted write installs the [inbox tables](../../server/store/inbox.ts) alongside the existing layout. A content key groups equivalent suggestions across revisions within a checkout. The [private list](../../server/lessons/inbox/review.ts) binds displayed content to the exact copies. The [decision](../../server/lessons/inbox/decide.ts) consumes matching copies or forgets the selected saved record. [Expiry](../../server/retention/expire.ts) clears pending text and markers after 30 days. Withdrawing consent purges all inbox data in the same transaction. See [private review](lessons.md#private-review-inbox) for limits and migration order. In a qualified terminal, [the native entry point](../../scripts/mac/dashboard/Native/ProposalLaunch.swift) checks the signed installation and [client process](../../scripts/mac/dashboard/Native/ProposalClient.swift) before starting Node. A separate [control channel](../../server/agents/proposal-command.ts) carries one-use challenges. Only the [suggestion responder](../../server/mcp/proposals.ts) handles client input. Its [writer](../../server/lessons/inbox/delivery.ts) binds the connection to the original local permission. The [native menu](../../scripts/mac/dashboard/Native/ProposalSettings.swift) manages [enrollment](../../server/projects/proposal-enrollment.ts) under a separate [installation reservation](../../server/store/proposal-roster.ts). See [client limits](lessons.md#lesson-sources-on-this-mac). The paired viewer, dashboard and monitor remain read-only.
- **Grok confirmation.** The [separate entry point](../../scripts/mac/dashboard/Native/main.swift) filters a [foreground candidate](../../scripts/mac/dashboard/Native/ProposalClientGrok.swift). Its detached runtime has no direct authority. The [private exchange](../../scripts/mac/dashboard/Native/ProposalExchange.swift) selects confirmation mode. The engine [checks and snapshots](../../server/lessons/inbox/confirm-submission.ts) a normalized copy before [preview](../../scripts/mac/dashboard/Native/GrokConfirmation.swift). A [one-way cancellation pipe](../../scripts/mac/dashboard/Native/GrokPrompt.swift) can only stop it. The operator confirms outside the write reservation. The [Grok helper](../../scripts/mac/dashboard/Native/GrokApplication.swift) runs the blocking exchange on one worker. AppKit stays on the main thread and continues processing events after a decision, even if the client sends nothing else. If macOS routes a dashboard launch to the helper, it brings forward the regular dashboard or starts a separate instance without proposal arguments. The [writer](../../server/lessons/inbox/delivery.ts) checks the original binding and revision under lock before admitting that copy. The separate [baseline matcher](../../server/agents/grok/launcher.ts) cannot authorize a submission. See [operator steps](lessons.md#confirm-a-grok-draft).
- **Recall.** An [eligible reader](../../server/lessons/reader.ts) needs a current checkpoint at the bound task version in the same checkout. A new task must save first. A chat resuming an eligible task can [request hints](../../server/lessons/recall.ts) for an operation and symptom. Current proofs take priority. [Reuse after a commit](lessons.md#reuse-after-a-commit) needs a checkpoint on that commit and a fresh, successful comparison against it. The returned text comes from reviewed guidance. The original private note stays at its source.
- **Inspect.** The [Mac dashboard](../../server/viewer/dashboard-request.ts) reads [lesson summaries](../../server/lessons/summaries.ts) from the selected saved-task folder and checkout. It shows the reported failure, fix and check separately from any independent comparison, revision match and count of recorded approvals. Zero approvals means none are stored. A count alone cannot establish current sharing permission. The reader excludes expired reports without deleting them. It counts malformed or unsafe reports separately and refuses impossible report times or oversized lists. Invalid proof times leave the independent result unavailable, preserving any dispute. A shared Codex label covers Desktop and CLI. Missing client or revision information is unknown. It never selects a task or runs a comparison.
- **Share.** A separate sanitized hint requires [human approval](../../server/lessons/sharing/review.ts) of its exact wording and destination. A [fresh check](../../server/lessons/sharing/read.ts) validates both projects on read. Lesson tools neither query Brain for hints nor publish lessons to it. The separate offline [trial](../../server/brain/trial.ts) evaluates supplied comparisons without opening the private store.
- **Use.** [Agent instructions](./lesson-instructions.md) ask the agent to check relevance independently. A later checked fix needs its own save and report. The service cannot infer that a recalled hint caused it.

The [synthetic client test](../../tests/unit/agents/learning.test.ts) shows this boundary. A Claude connection saves and reports. A different Codex task gets no hint before saving, none for a different operation and one matching hint after saving. Its read leaves the original task unchanged.

To check a change, start with [task selection tests](../../tests/unit/sessions/contrast.test.ts), [save conflicts](../../tests/unit/handoffs/save.test.ts) or [lesson recall](../../tests/unit/lessons/recall.test.ts). Update this map when a boundary changes. See [private memory](./private-memory.md) for the decisions behind it.
