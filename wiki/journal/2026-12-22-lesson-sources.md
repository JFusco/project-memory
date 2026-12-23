---
date: 2026-12-22
topics: [lessons, architecture]
plans: [2026-12-22-private-lesson-suggestions-from-approved-clients-7203605b61.md]
issue: 'https://github.com/jfusco/project-memory/issues/327'
issues: ['https://github.com/jfusco/project-memory/issues/327']
---

# Private lesson sources in the Mac app

The [Lesson Sources menu](../topics/lessons.md#lesson-sources-on-this-mac) manages which installations may suggest a private draft for the selected checkout. A client that can report activity still needs a separate approval to write drafts. It receives no task access. A shared host without individual proof remains unavailable.

Lesson Sources and the in-app editor share the [native Lessons layout](../../scripts/mac/dashboard/Native/LessonPanelSurface.swift), field colors, menu controls and keyboard focus treatment. Instructions wrap below the selected action. Changing checkouts clears the previous status while the app checks the next one.

Activity and Lessons now use the same HTML select. The project switcher shares its appearance and keeps the actions for changing or closing a project. The [stylesheet](../../scripts/mac/dashboard/Web/style.css) imports the color, typography, spacing and shape tokens before the screen styles. The [controls](../../scripts/mac/dashboard/Web/ui/controls.css) compile offline. The current light or dark setting selects the same named colors for each screen. The signed app uses those measurements for its native menus and draws from the same theme colors, so the web view never needs to handle a private decision.

The [inbox](../topics/architecture.md) checks the original enrollment at admission. A native control channel keeps the destination and the client identity separate from the five submitted fields. A cancelled call can interrupt a waiting write. The Mac reviewer decides what to keep.

[Source tests](../../tests/unit/lessons/inbox/source.test.ts) cover an unproven sender beside an approved one. The [window check](../../tests/mac/window.mjs) uses a disposable signed driver. A driver cannot establish that an ordinary client invokes the tool without a prompt. Verify that separately before enabling any live route.
