---
status: "implemented"
executed: true
evidence: ["scripts/mac/dashboard/Web/transitions.js and tests/unit/viewer/mac-motion.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#293"
topics: ["architecture"]
digest: "8d27078c5aee27fa5d24064c4617fff751e1d2fc0708e3ceb3c80a81a6058a2b"
---

# Smooth Mac navigation

1. Follow the visible order of sidebar buttons, Activity sections and saved tasks. Move down toward a lower item and up toward a higher item. Keep Refresh, filters and paging still.
2. Move one highlight as soon as the selection changes. Interrupt it at its displayed position. Keep keyboard focus visible and respect Reduce Motion.
3. Clear the departing screen immediately. Animate only empty shapes in its place. Keep the shapes away from controls and the live content. Cancel pending work on navigation, errors and visibility changes.
4. Fade and slide in the destination. Stagger up to six visible rows. When switching saved tasks, animate the detail rows. Restore scroll and focus on return to Timeline and Add client.
5. Check interrupted navigation, delayed reads, keyboard controls and client installation checks. Sample actual WebKit frames using a disposable fixture with six tasks and verify the signed dashboard separately.
