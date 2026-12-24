---
topics: [architecture, lessons]
plans: [2026-12-24-simplify-the-mac-app-and-remove-duplicate-controls-82b5059dd4.md]
issue: 'https://github.com/jfusco/project-memory/issues/352'
issues: ['https://github.com/jfusco/project-memory/issues/352']
---

# Simplify the Mac window

[Lessons](../topics/lessons.md#review-a-desktop-draft) opens first. The app keeps the [Desktop list](../../scripts/mac/dashboard/Native/UnassignedSection.swift) in AppKit and separates it from project suggestions. Saved tasks holds task reports. Connections keeps six permission rows and one shared Codex activity entry. The project menu holds folder settings and Close project.

The [window checks](../../tests/mac/NavigationCheck.swift) cover the three destinations, stable tab controls and compact keyboard navigation. The optional Pip companion was retired with its controls and dedicated exercises. The [native checks](../../tests/mac/UnassignedCheck.swift) cover privacy, destination, cancellation and decision handling. This presentation change does not grant permission to capture or verify lessons.
