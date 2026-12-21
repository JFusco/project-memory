---
topics: [architecture]
plans: [2026-12-21-navigate-before-choosing-a-project-e9c7d14c3a.md]
issue: 'https://github.com/jfusco/project-memory/issues/260'
issues: ['https://github.com/jfusco/project-memory/issues/260']
---

# Navigate before choosing a project

On first launch, four sidebar buttons silently returned to Overview. The earlier window check chose a project before trying them. The [screen switcher](../../scripts/mac/dashboard/Web/navigation.js) now opens the requested screen without reading any project data. The [folder picker](../../scripts/mac/dashboard/Native/Bridge.swift) reports cancellation separately so a cancelled project change keeps the current screen and timeline filters.

At the minimum window size, showing Pip could cover Setup. Pip now starts between the navigation and footer controls. The [Mac window checks](../../tests/mac/NavigationCheck.swift) exercise each screen before and after opening a sample project, including click targets with Pip visible. The [navigation test](../../tests/unit/viewer/mac-navigation.test.ts) checks the active screen and requests before selection.
