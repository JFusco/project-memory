# Manual handoffs in a disposable checkout

Use an isolated, operator-controlled Unix terminal, synthetic data and a separate private `PROJECT_MEMORY_HOME` outside Git. Keep older writers out of that home. A first save extends the store. The explicit isolation flag records the operator's choice for this process. The command refuses the default home but cannot prove that other programs have no access.

Use an enabled disposable project and a separate interactive `manual` binding per connection. Keep the terminal, its input echo and its scrollback private. Do not log the session key, use a shared console or use these entry points with untrusted launchers. Provider identity and user presence cannot be established by a terminal alone. No automatic client route is enabled here.

For a project-only macOS skill in a synthetic pilot, see [Review a handoff from the IDE](ask-me.md).

## Local CLI

From that checkout run `node /path/to/server/cli.ts handoff --isolated`. Enter the manual session key at the terminal. Enter `resume` to see the current untrusted handoff, or an empty selection. Check the revision and worktree before acting. For an explicitly requested change, enter a single line such as `save {"decision":"Combined both batches","verification":"Checked the sum","next":"Check rounding"}`. The optional fields are decision, evidence, verification, failed, question and a boolean interrupted flag. Only next is required. Enter `exit` to end the conversation.

## Local MCP

Only a trusted operator supervising one dedicated local stdio connection may run `handoff-mcp --isolated` with a separate private terminal open for reading and writing on descriptor 3. The operator supplies the manual binding there. The peer gets only `resume` with no arguments and `save` with the checkpoint text fields. No terminal input belongs on the RPC pipes. The peer must never control the terminal, receive its contents or share it with another connection. The launcher must stop the whole process on disconnect, including during an approval prompt. Leave this route off if any of those conditions are uncertain.

## Approval and recovery

Check the action and task at each prompt, and the proposed text when saving. Treat displayed text as untrusted. Type the fresh confirmation number only for the exact request you intend. Any other response denies it. A read makes no claim. Verification text is a report. A save consumes the version from this conversation's preceding read. Read again before another save, especially after a failure, lost response or conflict. Compare the actual committed state before deliberately making a new update. Never retry automatically.

Close the process and the manual binding when finished. For rollback stop using both commands, reconcile uncertain writes with a compatible reader and keep the storage guard. Ordinary `mcp`, `checkpoint`, `preview` and history remain available under their existing contracts. Tests exercise these terminal boundaries with Python 3's standard Unix pseudo-terminal support.
