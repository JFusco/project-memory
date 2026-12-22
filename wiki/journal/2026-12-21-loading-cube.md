---
topics: [architecture]
plans: [2026-12-21-show-the-project-memory-cube-during-slow-reads-b07a9655bc.md]
issue: 'https://github.com/jfusco/project-memory/issues/297'
---

# Show when a Mac screen is loading

[Navigation](../../scripts/mac/dashboard/Web/navigation.js) clears the previous screen as soon as a read starts. If the read is still pending after 180 milliseconds, [the indicator](../../scripts/mac/dashboard/Web/loading.js) names the destination while a highlight moves over the cube. The caption uses fixed labels. It contains no data from the project.

The current visit owns the wait across all related reads. Another visit cancels it immediately. A delayed reply from the earlier visit cannot clear the new indicator. Errors keep the existing recovery controls and status.

The [window tests](../../tests/unit/viewer/mac-window.test.ts) exercise delayed replies with a controlled clock. A separate WebKit preview held sample replies, checked the two themes at both window sizes and verified that the cube stayed still with simulated reduced motion. The preview used no personal data or live clients.
