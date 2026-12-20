---
topics: [private-memory]
plans: [2026-12-19-offer-explicit-resume-and-save-in-isolated-operator-sessions-9ff28c819a.md]
issue: 'https://github.com/jfusco/project-memory/issues/61'
issues: ['https://github.com/jfusco/project-memory/issues/61']
---

# Expose manual handoff operations

An isolated CLI session or supervised stdio connection can read a selected checkpoint and request an explicit update. The operator controls a separate confirmation channel. The session remembers one observation for one save attempt. Existing tool configurations receive no additional powers.

Disposable terminals cover two concurrent peers, denial, stale updates and a subsequent CLI change. Unsupported hosts stay disconnected.
