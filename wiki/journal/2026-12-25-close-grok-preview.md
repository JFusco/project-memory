---
topics: [architecture]
plans: [2026-12-25-keep-the-grok-preview-responsive-between-requests-74172c5cc0.md]
issue: 'https://github.com/jfusco/project-memory/issues/442'
issues: ['https://github.com/jfusco/project-memory/issues/442']
---

# Keep processing window events after a Grok decision

The helper could accept a preview and then block the main thread waiting for another message. The last frame of the panel could stay on screen. The [Grok event loop](../../scripts/mac/dashboard/Native/GrokApplication.swift) keeps AppKit responsive while one worker waits for the client. The existing prompt lock, cancellation checks and per-draft consent still apply.

The [disposable window check](../../tests/mac/GrokPreviewCheck.swift) verifies that the panel disappears and the main thread responds after Send and after Cancel with no intervening client activity.

## Check ordinary dashboard launches

A running preview helper can receive the next ordinary app launch. In a separate signed test bundle, pair the production Grok event loop with a disposable dashboard window on a no-argument launch. Open that bundle normally while its helper waits for the first preview. Close the dashboard, accept a synthetic preview and open the bundle again. Expect the regular window each time and a successful Cancel on the same helper afterward.

Without the reopen delegate, Launch Services returned the helper without showing a dashboard after Send. With the delegate the window appeared on both launches and the helper handled the second decision. No client arguments or lesson fields are forwarded to the dashboard.
