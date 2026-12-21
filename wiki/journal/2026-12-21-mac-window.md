---
topics: [architecture]
plans: [2026-12-21-restore-the-project-memory-mac-window-4bcec1e457.md]
issue: 'https://github.com/jfusco/project-memory/issues/248'
issues: ['https://github.com/jfusco/project-memory/issues/248']
---

# Restore the Mac window

The original Lab window, local asset loader, sidebar, styles, icons, motion and optional Pip now use the [current engine](../topics/architecture.md#read-data-for-the-mac-app). The test scenarios, archived engine and old client setup actions stay outside the application.

The [reader tests](../../tests/unit/viewer/mac-reader.test.ts) exercise pipe limits, timeouts and cancellation. The [window test](../../tests/mac/WindowCheck.swift) uses fictional data and the production WebKit handler. It checks the folder labels, the saved task list and detail, client rows, project changes and a locked database. Source selection in this test is simulated. The app resolves the bundle root before it checks the resource folder. This handles Mac temporary paths that start with either `/private/var` or `/var` and keeps the checks inside the app. Installation and launcher verification belong to the Activity delivery.
