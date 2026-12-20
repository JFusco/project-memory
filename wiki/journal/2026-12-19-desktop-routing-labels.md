---
topics: [private-memory]
plans: [2026-12-19-reject-desktop-routing-labels-1c4c97fee5.md]
issue: 'https://github.com/jfusco/project-memory/issues/101'
issues: ['https://github.com/jfusco/project-memory/issues/101']
---

# Reject desktop routing labels

A route can choose a different model on the next turn. A grant needs an independently verified recipient. The same check now rejects known routing labels before title delivery, when granting access and when reading older grants. Old rows can still be withdrawn.

The [grant tests](../../tests/unit/projects/grants.test.ts) cover disabled legacy rows, revocation and an unaffected client. The [reply tests](../../tests/unit/agents/cursor/matching.test.ts) check both model and provider inputs. See [private memory](../topics/private-memory.md) for the scope.
