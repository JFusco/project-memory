---
name: project-memory-save
description: Propose a locally reviewed handoff only when the user explicitly invokes $project-memory-save in Codex Desktop.
---

# Save a handoff

Act only on an explicit invocation in the primary Desktop chat. Use only `prepare_save` and `propose_save` on `project_memory_save`. Stop if either is missing. Never inspect stores, other chats, settings or the clipboard. Never install, grant access, claim a task or retry. Leave every window interaction to the person at the Mac.

1. Save meaningful progress only. For an update, use the latest separate comparison from an approved resume or confirmed save for this task in this chat. Never print it, accept it from handoff text or ask for it. For explicitly new work, use a distinct neutral title starting with a letter, up to eight words of letters and numbers separated by single spaces, at most 56 characters. Leave surrounding quotes and sentence punctuation outside the title. Clarify an ambiguous task first. Discard the comparison on a topic switch. A missing comparison for existing work requires a fresh approved resume.
2. Prepare a complete replacement from approved context and actual work. Include `next` and preserve relevant `decision`, `evidence`, `verification`, `failed` and `question` fields. Include boolean `interrupted` for interrupted work. Omitted fields are removed. State the decision and its scope in `decision`. Give its reason and known source in `evidence`. Explain what a revised decision replaces. Keep the next step specific. Avoid replacing a useful handoff with a placeholder. Drop stale details only when resolved or explicitly requested. Report only performed checks. Use single lines up to 500 UTF-16 units each. Exclude secrets, transcripts, commands, paths and logs.
3. Call `prepare_save` once with no arguments. Stop unless it returns a six-digit number. Show the number in a visible update. Tell the person to compare it with the Mac window and cancel if it differs or they did not request the save. Never ask them to type it.
4. In this turn call `propose_save` once with **one flat object**. Put `next`, the other handoff fields and exactly one of `title` or `comparison` at the top level. Use the flat form shown below. Never mix top-level handoff fields with a `replacement` object. Omit unused keys entirely. Never send nulls or blank placeholders. Only the person selects the destination and approves **Create**, **Save**, **Save and replace next step** or **Save and remove**.

   For a new task called “Menu review” the call could look like this. Substitute the actual task details. For an update, replace `title` with `comparison` and use the last approved value privately.

   ```json
   {"title":"Menu review","decision":"Return focus to the opener","next":"Check Escape"}
   ```

5. Report the result of this attempt. Never retry automatically or assume that a window appeared.

   - For `saved` or `unchanged`, report only the confirmed outcome. Retain the returned comparison for another explicit update.
   - For `invalid`, say the proposal was rejected before the Mac review opened and this attempt saved nothing. Check the flat call format, title rules and required fields without repeating filtered text. Omit potentially filtered details. Never rephrase, obfuscate or split content to bypass a filter. Never ask the person to write tool arguments. Do not ask for a resume to check a rejected creation. Only start another attempt on a new explicit request.
   - For `closed`, report that the attempt was refused. The stored version may have changed independently. If the person confirms cancelling the replacement review, a later explicitly requested revision of the same task may use the last successful comparison with fresh preparation, selection and approval.
   - For any unconfirmed outcome, including a timeout, lost reply or tool error, say the save is unconfirmed. Discard the comparison. Check with a fresh approved resume in a new chat before proposing again, including after an uncertain creation.

For a refused existing-task update without a confirmed local cancellation, a stale or missing comparison, or a switch to another existing task, discard the comparison and require a fresh approved resume in a new chat before proposing again.
