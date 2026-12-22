---
status: "implemented"
executed: true
evidence: ["scripts/mac/dashboard/Web/transitions.js and tests/unit/viewer/mac-motion.test.ts"]
source_tool: "codex"
source: "JFusco/project-memory#293"
topics: ["architecture"]
digest: "a1790867fa2603f09966c291ecf76bc7d4e5b55292b48ede5d0893207998b6d3"
---

# Full vertical travel between main Mac screens

1. On a different main screen, measure one visible page below the toolbar. Bring lower destinations down from above and higher destinations up from below. Move the departing empty surface the same distance. Use 260 milliseconds. Follow the position on screen if interrupted.
2. Clip rows and shapes to the visible area during travel. Keep short motion for tasks, records, project selection and Back. Keep the sidebar responsive. Remove private text immediately and honor Reduce Motion.
3. Extend the fixture for delay, rejection, cancellation, menu selection, both directions and a reversal in progress. Measure full travel in WebKit for tall and short pages in normal and compact windows. Test the signed build, rerun independent review and show a local sample video from the reviewed assets.
