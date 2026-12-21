---
topics: [client-setup, architecture]
plans: [2026-12-21-test-a-codex-cli-connection-ae9e667e87.md]
issue: 'https://github.com/jfusco/project-memory/issues/276'
issues: ['https://github.com/jfusco/project-memory/issues/276']
---

# Test a Codex CLI connection

The [Codex CLI sample](../topics/client-setup.md#codex-cli) found one restricted tool and confirmed its absence on restart. A broken server could appear enabled while returning no tools. The test therefore requires successful discovery before reporting a connection. [Both clients](../topics/architecture.md#check-an-app) use the same temporary checkout and cleanup. The Claude Code sample still connected and exited cleanly.

An offline check of Codex CLI 0.177.3 with synthetic folders listed no project hooks before project trust, one with a project hook file, two with matching inline and file registrations and two with matching home and project registrations. Individual hooks were still marked untrusted. This measured discovery only. A second empty home saw none. No hook ran. No user configuration changed.

A turn identifier does not establish direct human submission. Overlapping registrations can also duplicate events. The [existing checks](../../tests/unit/agents/codex/correlation.test.ts) preserve refusals for ambiguous workers, automated input and other checkouts. No live recording or private task enrollment was established. Existing reviewed saves are unchanged.
