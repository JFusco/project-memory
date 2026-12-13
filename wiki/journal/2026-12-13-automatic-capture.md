---
topics: [private-memory]
plans: [2026-12-13-automatic-capture-in-approved-worktrees-8319c66a9f.md]
issue: 'https://github.com/JFusco/project-memory/issues/4'
issues: ['https://github.com/JFusco/project-memory/issues/4']
---
# Start collection on the first interactive prompt

[Issue 4](https://github.com/JFusco/project-memory/issues/4) removes repeated manual setup for observation. A local hook checks the approved worktree, host, native conversation and current policy. Each automatic timeline has a separate identity so it cannot authorize MCP operations or resume a task.

The [capture tests](../../tests/unit/agents/automatic.test.ts) cover filtering, isolation, host signals and opt-out. Disposable interactive sessions produced prompt, file-read and turn-end records in Codex CLI, Claude Code, Grok terminal, the Cursor editor and Grok Build Agents Window. The desktop windows send different host signals through the same hook file. The second window required recognizing the local Agents Window layout.

See [private task memory](../topics/private-memory.md) and [setup and limits](../../docs/automatic.md).
