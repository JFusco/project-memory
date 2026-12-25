---
status: "implemented"
executed: true
evidence: ["tests/unit/agents/setup-preview.test.ts", "tests/unit/agents/setup-capabilities.test.ts", "tests/unit/agents/client-setup.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#458"
topics: ["architecture", "client-setup"]
digest: "eaf45cb04dc2ad798b71f6f28ffd08efe39f4998a94037d99d4b37911c9ed34e"
---

# Generate setup guidance and preview selected targets

Use the existing adapter and permission boundaries to describe each client. Generate the summary and client instructions together. Test missing tools, unexpected hooks, excessive grants and swapping Codex surfaces. Check the committed output twice and reject malformed sections.

Identify the exact client, profile, configuration file, checkouts and saved folders for a proposed setup. Detect changes before returning a preview and again before reuse. Use only explicit selections. Do not interpret configuration contents or open a saved project database. Exercise ten disposable selections including linked worktrees and ensure no enrollment or file changes. Test aliases, moves, edits, replacements and scope changes.

Keep installation, Mac controls, live client qualification, existing version pins and all permission changes outside this change. Document verification and how to revert the feature as one unit.
