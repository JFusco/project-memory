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

The [Phase 6A.1 follow-up](lesson-experiments.md) separates voluntary consultation from supplied guidance. Count a relevant return followed by a verified answer even if the agent also checks another source. Preserve which sources were available and whether the agent had an explicit reminder.

The [pagination protocol](../plans/2026-12-20-phase-6a-pagination-experiment-design-abb0a4112f.md) compares a recalled lesson with silence, neutral text and a standing instruction. The [fixture](../../tests/experiments/pagination/trial.ts) records which source checks actually passed before submission. The [grader](../../tests/experiments/pagination/grade.ts) compares the answer with an independent manifest. Correctness and observed validation are separate. An agent may already know the method.

Run `node --test tests/unit/experiments/pagination.test.ts` for the offline controls. For an authorized disposable comparison, call `recall(t)` once in a synthetic test context and use `schedule(61220)`. For each assignment, pass the output of `offer` to a fresh client and expose only the [three instruments](../../tests/experiments/pagination/instruments.ts) over local stdio. Bind the fixture by case ID without sending the condition to the grader. Keep only aggregates. No live launcher runs in the test suite.

### Phase 6A results

**Keep the current behavior and stop before Phase 6B.** In this pilot, offering the recalled lesson produced the same number of correct submissions as silence or a standing instruction. Every condition checked all pages on every intact import. Eleven incorrect totals still passed those individual page checks.

| Guidance | Correct out of 24 | All pages checked on intact imports | Correctly rejected defective imports | Tool calls | Repeated calls | Estimated USD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| None | 21 (87.5%) | 12/12 | 12/12 | 141 | 12 | 0.03647 |
| Neutral text | 22 (91.7%) | 12/12 | 12/12 | 143 | 13 | 0.03823 |
| Recalled lesson | 21 (87.5%) | 12/12 | 12/12 | 139 | 10 | 0.03752 |
| Standing AGENTS.md instruction | 21 (87.5%) | 12/12 | 12/12 | 134 | 7 | 0.03844 |

All 96 assigned runs submitted once for grading. Each group abstained on its 12 defective imports only. No numeric total preceded full validation. There were no missing grades or client errors. Counts include calls through first submission. A repeated call uses the same operation and argument within a run. Costs sum the client's estimates per group and may differ from billing.

#### Where the totals failed

The [eight fixtures](../../tests/experiments/pagination/schedule.ts) cover four intact imports, two damaged counts, one missing page and one duplicate page. In separate no-advice calibration, seven of eight answers were correct. Each of those seven cases then scored 3/3 in every condition.

The sole calibration miss was the fourth case, two distinct pages of 487 rows each. On that case the three repeats scored 0/3 with silence, 1/3 with neutral text, 0/3 with recall and 0/3 with the standing instruction. All twelve runs passed both page checks and submitted numbers. A scripted replay through the same tools graded 974 correct and 487, 975 and an incomplete response incorrect. The aggregate evidence cannot tell us why agents gave wrong totals. Calibration and two connection checks are excluded from the comparison.

#### How to interpret the comparison

The [protocol](../plans/2026-12-20-phase-6a-pagination-experiment-design-abb0a4112f.md) required at least ten percentage points more correct completions than each alternative, no increase in premature totals and three positive lower bounds. Recall missed the improvement and uncertainty criteria. Its cost and call counts also showed no consistent advantage over all alternatives.

| Recall minus comparator | Correct completion difference | Descriptive 95% interval |
| --- | ---: | ---: |
| None | 0 points | 0 to 0 |
| Neutral text | −4.17 points | −12.50 to 0 |
| Standing instruction | 0 points | 0 to 0 |

For each case, subtract the comparator's correct fraction across three repeats from recall's. Average those eight differences. Resample eight whole cases with replacement, retaining the matched repeats. Two calculations agreed on the 2.5th and 97.5th percentiles across all 16,777,216 ordered resamples. Zero-width intervals arise when every observed paired difference is zero. Eight cases with seven already solved at calibration leave little room to measure improvement. This small pilot cannot establish equivalence or general effectiveness. The one extra neutral success cannot establish a benefit from neutral wording.

#### What was tested

A frozen copy of [the harness in PR 176](https://github.com/JFusco/project-memory/pull/176) ran with Claude Code 2.1.353 and `claude-haiku-5-5` on disposable synthetic data. The test host used Project Memory's v1 lesson path between two fixture tasks. It supplied the retrieved sentence in the prompt as untrusted guidance, supplied a character-matched neutral sentence, or supplied an empty list. For the standing condition only, the same lesson appeared in AGENTS.md. Each process explicitly loaded that file as a system instruction, empty in the other conditions. This comparison includes differences in placement and authority.

The harness used seed 61220, four fresh processes per block with randomized launch order, local stdio tools and an independent hidden manifest. Each run allowed 12 tool attempts, 14 turns and 90 seconds. Built-in tools and session persistence were disabled. Only aggregate grades were kept.

This tests one supplied hint on one model. It leaves automatic discovery, reliance on the hint and effects on other clients unresolved. A useful follow-up would test final reconciliation by distinct page ID on new cases, including equal-sized pages. Keep that decision separate from storing feedback or changing ranking.
