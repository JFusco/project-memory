---
topics: [architecture]
plans: [2026-12-21-smooth-mac-navigation-8d27078c5a.md, 2026-12-21-full-vertical-travel-between-main-mac-screens-a1790867fa.md]
issue: 'https://github.com/jfusco/project-memory/issues/293'
---

# Smooth Mac navigation

The sidebar used to wait for data before replacing its highlight. Pages entered from the left, even when going up the list. The dashboard now selects the requested item immediately and compares the winning result with the page last displayed.

[Navigation](../../scripts/mac/dashboard/Web/navigation.js) restores list position and focus. [Transitions](../../scripts/mac/dashboard/Web/transitions.js) keeps one highlight and discards the old controls and text immediately. Brief empty panel shapes can fade while a new screen opens. They cannot receive clicks or trigger client checks. A project change, failed read or reduced motion clears them.

[Regression tests](../../tests/unit/viewer/mac-motion.test.ts) cover a delayed reply, an interrupted highlight, Activity’s position above Connections and reducing motion during navigation. A separate WebKit run with synthetic data sampled all ten adjacent moves, rapid reversals, task details with six visible titles and the return to a filtered list. The test window used its own samples and granted no project access.

Main screens travel the full height below the toolbar. The departing surface starts at the visible position even when someone reverses direction. A tall page clips rows that belong below the window. Detail views and project changes keep the short movement. The separate frame checks measured both directions in normal and compact windows.
