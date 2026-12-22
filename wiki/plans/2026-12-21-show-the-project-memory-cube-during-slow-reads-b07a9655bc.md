---
status: "implemented"
executed: true
evidence: ["JFusco/project-memory#297 · Slow reads in the Mac app"]
source_tool: "codex"
source: "JFusco/project-memory#297"
topics: ["architecture"]
digest: "b07a9655bcc6d10a6f3b1a0479af7ba8076394d9360052d68a1f03119e14bd33"
---

# Show the Project Memory cube during slow reads

## Main window

- Center an inline mint cube and a short description in the content pane below the toolbar. Keep the navigation and Refresh available. Use the existing status for announcements and mark the main content busy during a read.
- Use the screen or detail name only. Keep the cube still with Reduce Motion. Keep all resources inside the existing WebKit bundle.
- Start the read immediately. Wait 180 milliseconds before showing the cube. Keep a single deadline across related reads. Exclude time spent choosing a folder or checking an installation.
- Clear the previous screen and timer on a new visit. Only that visit can finish the current wait. Keep keyboard focus, filters, transitions and error recovery intact.

## Checks

- Use controlled time and delayed replies to test fast, slow, failed and overlapping reads. Verify the initial screen, refresh, Activity panes, task and event detail, folder cancellation and client checks.
- Use a disposable project to verify the Mac window. Check both themes and sizes, accessibility markup and simulated reduced motion. Compare intermediate frames and duration in an isolated WebKit recording using only synthetic replies.
- Run local verification, independent review and signed build checks on the delivery candidate.
