---
topics: [architecture]
plans: [2026-12-21-read-retained-lessons-for-one-checkout-a4e676cd7d.md]
issue: 'https://github.com/JFusco/project-memory/issues/299'
---

# Read retained lessons for one checkout

Hook counts cannot say which fixes a project has learned. The [dashboard reader](../../server/lessons/summaries.ts) now checks the selected checkout and saved source without choosing a task. It shows what the agent reported and when an independent check ran. A changed commit or disputed comparison is visible separately from the count of approval records still retained. Malformed or unsafe reports contribute only to a withheld count. Earlier layouts without learning support are distinct from learning being off. [Synthetic tests](../../tests/unit/lessons/summaries.test.ts) cover isolation, retention and invalidation. The screen follows separately.
