---
issue: 'https://github.com/JFusco/project-memory/issues/19'
issues: ['https://github.com/JFusco/project-memory/issues/19']
topics: [private-memory]
plans: [2026-12-13-seed-private-project-baselines-57bbcbd615.md]
---
# Seed private project baselines

The [private baseline](../../docs/baseline.md) gives connected agents a small set of deliberately approved facts. Approval checks a pinned commit. Reads withhold outdated sections and stay independent of task activity.

[Approval tests](../../tests/unit/baseline/approval.test.ts) cover isolation and source changes. Hook and MCP consumers cannot approve or clear notes.
