---
issue: 'https://github.com/jfusco/project-memory/issues/24'
issues: ['https://github.com/jfusco/project-memory/issues/24']
topics: [private-memory]
plans: [2026-12-13-verify-the-grok-terminal-launcher-9c805e977d.md]
---
# Verify the Grok terminal launcher

The native chat starts its [baseline tool](../../docs/baseline.md) through a local runtime and a shell. Direct tool discovery succeeded while an interactive read failed. Only the observed chain and existing direct launch can reach the terminal eligibility checks.

[Launcher tests](../../tests/unit/agents/launcher.test.ts) check the terminal identity and reject unknown wrappers or headless callers. A tool invocation may need a client approval.

A terminal-backed noninteractive Codex run exposed the same process lookup problem. The macOS lookup excludes ancestors by default, so both clients now include them in the mode check and match only the host process ID. A [focused test](../../tests/unit/agents/foreground.test.ts) checks this distinction without reading argument text.
