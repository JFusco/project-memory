---
topics: [maintenance-checks]
plans: [2026-12-24-keep-graphify-publishing-in-github-ba4c095a67.md]
issue: 'https://github.com/jfusco/project-memory/issues/364'
issues: ['https://github.com/jfusco/project-memory/issues/364']
---

# Keep shared Graphify publishing in GitHub

Background rebuilds can leave generated files dirty after Git returns.
The checked refresh workflow already publishes the shared map and HTML.
Preserve validation hooks and the graph merge driver. Use an isolated
checkout for previews and verify source directly when the map lags edits.

Run `node --test tests/unit/tooling/graphify-policy.test.ts` to check local hook files and setup
guidance. The [maintenance guide](../topics/maintenance-checks.md) links to setup.
[Delivery issue](https://github.com/JFusco/project-memory/issues/364)
