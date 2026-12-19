# Plan ledger

Executed-plan bodies are archived beside this file. Every historical candidate remains represented here after audit, including candidates that were not implemented or were outside this repository.

| Date | Plan | Status | Evidence | Topics |
| --- | --- | --- | --- | --- |
| 2026-12-13 | [Local project memory pilot](./2026-12-13-local-project-memory-pilot-6f57971a27.md) | partial | tests/unit/handoffs/claim.test.ts | private-memory <!-- plan:6f57971a2741b73b8e718da0cad6ab72699724761091149ae189e93c56174d76 --> |
| 2026-12-13 | [Automatic capture in approved worktrees](./2026-12-13-automatic-capture-in-approved-worktrees-8319c66a9f.md) | implemented | tests/unit/agents/automatic.test.ts | private-memory <!-- plan:8319c66a9ffb396c47e62d9c48488eaf786ca70c2a6db654238fc13da720851d --> |
| 2026-12-13 | [Explain skipped events and preserve useful topics](./2026-12-13-explain-skipped-events-and-preserve-useful-topics-90a737b4e8.md) | implemented | tests/unit/capture/reasons.test.ts | private-memory <!-- plan:90a737b4e820e7a9aeabe39b3c88237de9a1197d484c2d7891acca4480b4b7d3 --> |
| 2026-12-13 | [Retain safe topics from longer prompts](./2026-12-13-retain-safe-topics-from-longer-prompts-9a9ffda35c.md) | implemented | tests/unit/capture/activity.test.ts | private-memory <!-- plan:9a9ffda35ce1c771cdb1225bf441e20ff21778636145f3ee527ded1a56b748b3 --> |
| 2026-12-13 | [Seed private project baselines](./2026-12-13-seed-private-project-baselines-57bbcbd615.md) | implemented | tests/unit/baseline/approval.test.ts | private-memory <!-- plan:57bbcbd615b42c76f0caae2e2de75bb160916baf4f4217221c410fedfddc4c7e --> |
| 2026-12-13 | [Verify the Grok terminal launcher](./2026-12-13-verify-the-grok-terminal-launcher-9c805e977d.md) | implemented | tests/unit/agents/launcher.test.ts | private-memory <!-- plan:9c805e977dfcf5ca6d2a6d8c5111c4cea2218bf3f00857daae6ec3b2d64173fe --> |
| 2026-12-13 | [Preserve desktop baseline delivery at startup](./2026-12-13-preserve-desktop-baseline-delivery-at-startup-37f3f1606a.md) | implemented | server/agents/hook.ts; tests/unit/baseline/connection.test.ts | private-memory <!-- plan:37f3f1606a7434853d7f59b8361733b9d2b1800dc336ffa9f53bb7fe6b5b78b9 --> |
| 2026-12-13 | [Provide private project activity and baseline review](./2026-12-13-provide-private-project-activity-and-baseline-review-07863edca3.md) | implemented | server/viewer/explorer.ts; tests/unit/baseline/review.test.ts | private-memory <!-- plan:07863edca35255f05ebcf47c0242957ee41d0b7824c4b8747e8f59e465391c2d --> |
| 2026-12-19 | [Protect existing stores before handoff changes](./2026-12-19-protect-existing-stores-before-handoff-changes-c0081d7648.md) | implemented | tests/unit/store/compatibility.test.ts; tests/unit/store/recovery.test.ts | private-memory <!-- plan:c0081d764882c2ca4da0de312ad48f7affedaa197fa6b097bd92c6b9beb6c74f --> |
| 2026-12-19 | [Reserve one live interactive connection](./2026-12-19-reserve-one-live-interactive-connection-5fd864a0ad.md) | implemented | tests/unit/agents/connection.test.ts; tests/unit/sessions/connection.test.ts | private-memory <!-- plan:5fd864a0ad7aa47bc5763aa166b7d865411391dcae380de320cb48782f6230e4 --> |
| 2026-12-19 | [Select a current checkpoint per task](./2026-12-19-select-a-current-checkpoint-per-task-e37f744c3c.md) | implemented | tests/unit/handoffs/resume.test.ts; tests/unit/handoffs/save.test.ts; tests/unit/store/selection.test.ts | private-memory <!-- plan:e37f744c3c892a56ca0355f683117febdee96ed06a24ef7db2e4d852b9d1e7d5 --> |
<!-- wiki-plan-rows -->
