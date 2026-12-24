# Review a handoff from the IDE

This macOS pilot uses a disposable local checkout and synthetic data. The Cursor editor and Grok Build Agents Window can both request a local review. Use a fresh primary chat on **This Mac**. The skill is opt-in. It cannot identify the serving provider or authenticate a private chat on a shared tool connection.

## In the IDE

1. Type `/project-memory` and select the skill. If asked to run a command, check that it is the demo's local review launcher. In **Project Memory Review**, verify the checkout and select **Show tasks**.
2. Select **Start new** for unrelated work or pick a task by title. Even a single match needs a choice. Select **Open** and check the preview. **Cancel** keeps the handoff local. To share, choose **Copy for chat**, paste into the intended chat, check the content and send. Starting new also needs this step to share its blank review reference.
3. Work normally. For example, ask the agent to add two fictional deliveries, check the result and identify the next check. Treat previous decisions, reported checks and failed attempts as context to verify. A worktree warning means the agent must check the working files separately.
4. Type `/project-memory save` in the same chat. The agent drafts the update. Check the checkout and choose the **same** task or **Start new** again. Select **Review**. In **Review handoff**, check the title, decision, scope, evidence, reported checks, failed attempts and open questions. Choose **Create** for a new task or **Save** for an update with the same next step and no omissions. **Save and replace next step** shows the previous and proposed actions together. **Save and remove** names the omitted fields and still shows any change to the next step. Cancel to keep the current version.

Only “Update saved.” confirms a new write. “No change.” means the current content already matched. A closed review does not confirm copying or saving. If a command fails, times out, returns an uncertain result or the checkout revision changes, open a fresh review and inspect the current state before proposing another update. Never automatically retry. Switch to a new chat when changing tasks. A new task cannot erase what a chat has already seen.

## What crosses the boundary

- The local picker handles selection and approval. The launcher returns a short status. It grants no automatic access. The reference compares the task and revision with a fresh selection. It cannot select a task or approve a save.
- Copy replaces the Mac clipboard. Other local applications or clipboard managers may read it. The app never reads the clipboard or pastes into a chat. Verify the destination. Pasted content and the agent's draft can be retained by the IDE, its shell tooling or its provider. Keep real data out.
- Only use a trusted checkout, launcher and local environment. Cancel unsolicited dialogs. Another process with your account's access could read files or imitate a window. The local picker cannot protect against such a process. A model can ignore skill instructions. No connection to Brain, recording, global skill registration or automatic enrollment is needed.

## Reproduce with a synthetic project

A tester with Node 24.14+, Git and the macOS Swift compiler runs these commands once from the trusted Project Memory source checkout.

```sh
sh scripts/mac/build-review.sh
node scripts/mac/demo.mjs --synthetic
```

Open only the printed **Demo** folder in a local IDE. The script accepts no existing project. It creates a new Git repository in a temporary directory, enables that fixture with event recording off and places its private store in a sibling directory. The generated project-only skill adds the desktop loader's explicit invocation setting. Its launcher requires this exact working directory. Never commit or distribute the rendered launcher. It contains local paths. Keep the source checkout and local build in place during the test.

To verify the handoff, save a fictional result in one client. Open the same checkout in a fresh chat in the other client. Check the result, prior failure and next step, then verify **Start new** shows none of the earlier note. Cancel on an unexpected title or unsupported host. Each panel has a two-minute limit.

To roll back, close demo chats and dialogs and stop using the launcher. Inspect the generated temporary directory before removing just that demo and its sibling store. Remove only the local review build under `dist` when finished. Removing files does not remove provider records or clipboard history. For the existing operator terminal workflow, see [Manual handoffs](manual-handoffs.md).
