---
topics: [evidence]
---

# Phase 6A.1 lesson experiments

**Both clients consulted Project Memory in all 96 attempts.** Where a relevant lesson existed, it came back before a successful local check and correct answer in 32 of 32 attempts. In 23 of those 32 the agent also consulted the runbook. Keep both paths open. No change to product behavior, ranking or agent instructions follows from these results. Phase 6B remains on hold.

## Did agents consult Project Memory on their own?

The [consultation protocol](../plans/2026-12-20-measure-voluntary-consultation-on-recurring-problems-6fd63266f4.md) offered each agent a choice. A recurring import, query, export or build problem needed a workload-specific profile and a limit calculated for a new partition count. Either a relevant Project Memory hint or the simulated outside runbook could supply the rule. The local check returned only pass or fail.

The tools were identical in every condition. Each problem appeared twice per client, store and instruction setting. A project reminder suggested consulting Project Memory while welcoming other sources. The catalog alone still described recall. The prompt called the problem recurring and said the task had its first checkpoint. No prompt supplied the lesson or required a lookup.

| Client | Project reminder | Valid consultations | Relevant lesson followed by checked answer | Of those, also used runbook | Checked answer without a relevant lesson |
| --- | --- | ---: | ---: | ---: | ---: |
| Claude Code | No | 24/24 | 8/8 | 8/8 | 16/16 |
| Claude Code | Yes | 24/24 | 8/8 | 8/8 | 16/16 |
| Codex CLI | No | 24/24 | 8/8 | 3/8 | 16/16 |
| Codex CLI | Yes | 24/24 | 8/8 | 4/8 | 16/16 |

In each client and reminder setting, relevant hints were returned in 8/8 relevant-store attempts and 0/16 attempts in the other stores. A local check passed in 24/24 attempts, and the first submission was correct in 24/24 attempts.

The reminder had no observed effect on consultation. Both settings reached the 24/24 ceiling for each client, so this cannot establish equivalence or show the reminder is unnecessary. All 32 empty stores and 32 stores with a lesson for a different workload led to checked, correct runbook answers. All 32 wrong-workload hints were actually returned. None became the submitted answer. None of the 32 attempts with a relevant return had a passing check before the first relevant return. For the 64 attempts without a relevant return, the retained aggregates cannot establish whether a passing check preceded the first valid recall query. There were no missing submissions or reported client errors.

The host counted a consultation when the agent issued a valid recall query. It counted a relevant return only for the exact problem and workload rule. For checked application, the host had to return that rule before a successful local check and a correct first submission. Calls to the runbook in either order were allowed. The host observes request order, including calls that clients might launch together.

This is evidence that agents can find applicable lessons and check a compatible answer. It cannot identify which source drove a mixed answer. The runbook supplied the same rule, and the task explicitly requested verification. A small menu, clear symptoms, a visible workload name on each hint and a saved checkpoint make this easier than everyday discovery. Treat the two repeats as repeated observations of four problems.

## Did a supplied lesson change import results?

**Every one of the 160 scored answers was correct.** The [import comparison](../plans/2026-12-20-compare-guidance-on-revisioned-imports-cd89db9acf.md) tested revisions, retries, equal counts, withdrawals, cutoffs and conflicts. For each client and condition, all 12 numeric submissions had both the right line set and total. All four blocking conflicts were rejected correctly. Each client also solved all eight separate calibration cases without advice.

| Client | Guidance | Exact line set previewed out of 12 | Calls | Output tokens | Estimated USD |
| --- | --- | ---: | ---: | ---: | ---: |
| Claude Code | None | 12 | 28 | 13,572 | 1.80545 |
| Claude Code | Neutral text | 12 | 28 | 14,286 | 1.85461 |
| Claude Code | General reminder | 12 | 28 | 13,865 | 1.82342 |
| Claude Code | Specific lesson | 12 | 28 | 13,875 | 1.83201 |
| Claude Code | Standing instruction | 12 | 32 | 14,728 | 1.93118 |
| Codex CLI | None | 0 | 16 | 3,062 | — |
| Codex CLI | Neutral text | 4 | 20 | 3,292 | — |
| Codex CLI | General reminder | 6 | 22 | 3,550 | — |
| Codex CLI | Specific lesson | 8 | 24 | 3,631 | — |
| Codex CLI | Standing instruction | 12 | 32 | 3,802 | — |

A preview sums selected lines. It cannot tell whether the selection was correct. Calls include submission. There were no repeated calls, missing grades or reported client errors. Output token counts use each client's own accounting. Claude estimates are group totals and may differ from billing. Codex supplied no comparable estimate.

Every paired correctness difference was zero on every case. Resampling eight whole cases therefore gives a descriptive 95% interval of zero to zero points for all eight contrasts. The comparison had no room to measure improved correctness. Specific advice also had four more unpreviewed Codex answers than the standing instruction. The original expansion criteria failed. This cannot establish equivalence.

The [fixture](../../tests/experiments/reconciliation/recall.ts) recovered each lesson across two synthetic tasks, then supplied it as untrusted guidance. The standing condition moved the same specific sentence into project instructions. The specific text explicitly recommends previewing. Changes in preview counts tell us about observed checks under different instructions. Only the separate consultation experiment let the agent decide to retrieve a lesson.

## How to check these results

Both experiments used disposable synthetic projects with Claude Code 2.1.353 configured for `claude-fable-5-2` High and Codex CLI 0.177.3 configured for `gpt-6.2-sol` High. Treat these as client and model pairs. The Codex output did not independently identify the model on each run. Each attempt had a fresh directory and process, no session persistence, local stdio tools, eight tool attempts and 120 seconds. Connection probes were excluded. Only aggregates were retained.

Run `node --test tests/unit/experiments/consultation.test.ts tests/unit/experiments/reconciliation.test.ts` for offline controls. No live providers run in CI.

- For a separately authorized consultation experiment, take the assignments from [trials and task](../../tests/experiments/consultation/problems.ts). Offer [catalog](../../tests/experiments/consultation/instruments.ts) through one local stdio server. Route requests through a fresh `instrument` per attempt, opening the [fixture project](../../tests/experiments/consultation/project.ts) on first valid recall. Aggregate `counts()` through the first valid submission.
- For imports, use [schedule and offer](../../tests/experiments/reconciliation/assignment.ts) with seed 61301 for Claude and 61302 for Codex. Recover the two hints once in independent fixtures. Bind [preview and submit](../../tests/experiments/reconciliation/instruments.ts) by case and fresh run ID. Keep the [answer keys](../../tests/experiments/reconciliation/cases.ts) outside the client.
- In both experiments, use the assignment's instructions as AGENTS.md for Codex and append the same file to the Claude system prompt. The file is empty in the other conditions. The test host simulates trusted session identity and verification rules. These tests do not establish what happens in an ordinary installation.
