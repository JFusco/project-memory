# Pilot evidence

The reference was [ai-memory v3.7.5](https://github.com/akitaonrails/ai-memory/releases/tag/v3.7.5). Its release checksum matched and tests used a disposable home. Search found the replacement after a page edit and returned no result for the old term or after deletion. Two task pages in the same project matched a shared term. A different project did not find the private marker. A handoff could be listed without claiming, was unavailable in the other project, and could only be accepted once. These checks did not install any agent hooks.

Project Memory uses explicit task bindings and a local SQLite index. Regression cases came from reports on [project routing](https://github.com/akitaonrails/ai-memory/issues/2620), [parallel conversations](https://github.com/akitaonrails/ai-memory/issues/2702), [correction](https://github.com/akitaonrails/ai-memory/issues/2700) and [deletion](https://github.com/akitaonrails/ai-memory/issues/387). The companion tests cover two linked worktrees, multiple tasks, process races, revocation, expiry, rejected input, edit and deletion. The [agent guide](client-setup.md) distinguishes real MCP calls from tool discovery and simulated hook payloads.

## Optional evaluation

The Office keeps its hash-checked published reader and its own lessons. The review workflow keeps its plan research evidence, independent reviewers and immutable verdicts. Both continue to operate with the companion stopped. Live evaluation and user-level capture remain off.

Assess Office feature planning, plan review, implementation review and diff review separately. Freeze each ordinary output first. In a separate, explicitly approved comparison after the final verdict, reference only committed evidence already permitted for the task. Never feed private sessions or the comparison into a reviewer, recheck, evidence receipt, delivery decision or lesson record. No action is authorized by the comparison.

Use `project_memory trial` with a JSON score sheet on standard input. This offline scorer accepts `workflow` (one of `office-planning`, `plan-review`, `implementation-review`, `diff-review`) and `pairs`. Each pair requires the following fields.

- `baseline` and `comparison` with the same SHA-256 digest of the source revision, scope, frozen requirements and case identity. Each case must be distinct.
- `allowed`, `suggested` and owner-confirmed `useful` arrays containing only pointers formatted as the 40-character Git commit, a colon and the 64-character content digest. Prepare these from the caller's already authorized committed scope.
- Boolean `ownerGain`, `leak`, `authorityChanged` and `verdictChanged` assessments. Confirm gains against the frozen baseline.

At least 20 matched cases per workflow, three owner-confirmed gains and at least half of all references useful are required. A disclosure, out-of-scope reference, change of authority or changed verdict disqualifies a run. These are proposed pilot thresholds. The offline score trusts the supplied assessments. It never enables a workflow or proves a benefit from synthetic examples.

## Measuring a recalled lesson

The [pagination protocol](../plans/2026-12-20-phase-6a-pagination-experiment-design-abb0a4112f.md) compares a recalled lesson with silence, neutral text and a standing instruction. The [fixture](../../tests/experiments/pagination/trial.ts) records which source checks actually passed before submission. The [grader](../../tests/experiments/pagination/grade.ts) compares the answer with an independent manifest. Correctness and observed validation are separate. An agent may already know the method.

Run `node --test tests/unit/experiments/pagination.test.ts` for the offline controls. For an authorized disposable comparison, call `recall(t)` once in a synthetic test context and use `schedule(61220)`. For each assignment, pass the output of `offer` to a fresh client and expose only the [three instruments](../../tests/experiments/pagination/instruments.ts) over local stdio. Bind the fixture by case ID without sending the condition to the grader. Keep only aggregates. No live launcher runs in the test suite.
