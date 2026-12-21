---
topics: [client-setup, architecture]
plans: [2026-12-21-check-the-cursor-editor-installation-d2c16b63c4.md]
issue: 'https://github.com/jfusco/project-memory/issues/286'
---

# Check Cursor before opening a project

[Connections](../topics/client-setup.md#cursor) can check the tested editor in Applications. It [verifies the signed local files](../topics/architecture.md#check-an-app) without launching an editor or model. Another version remains unverified.

Cursor 3.35.11 passed the local check with network access denied. The disposable review launcher opened the Mac picker and returned “Review closed.” on cancellation. That exercise proves the local path only. The editor can inherit user settings and share tools between chats. Until an isolated local window and its intended recipient can be verified, editor discovery and automatic capture remain unconfirmed.
