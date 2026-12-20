---
status: "implemented"
executed: true
evidence: ["tests/unit/experiments/pagination.test.ts"]
source_tool: "codex"
source: "interactive/pagination-harness.md"
topics: ["evidence"]
digest: "abb0a4112f7863e4d239928d8d281f783b002842d9985b6b59a6ee66b6b54622"
---

# Phase 6A pagination experiment design

Implement the fixture and freeze the following protocol before collecting comparison results. Use a separate synthetic source task to prove a pagination fix, then get one verified v1 hint on a fresh consumer task after its first checkpoint. Keep each run separate from every other run. Use only disposable projects. Check that a correct guess, bad arithmetic, a missing page, repeated checks, damaged data, a stale handle and late validation produce the expected independent grades. Stop on a false verification or cross-run credit.

## Comparison

Use Claude Code with the model pinned to `claude-haiku-5-5`. The test host supplies the guidance before work starts. This estimates the effect of an offer. It cannot measure automatic recall, an agent's private reasoning or transfer to another client.

Use the schedule with seed 61220. Run eight separate no-advice calibration tasks first. Label a case easy if its calibration answer was correct and difficult otherwise. This noisy split is descriptive only. Then run all eight cases three times each. Randomize block order and shuffle the four conditions within each block. Keep every assigned trial, including delivery failures. Keep calibration out of all comparisons.

- Supply an empty list of hints.
- Supply a neutral string matched to the hint's character count.
- Supply the frozen hint through the same untrusted guidance field.
- Leave the list empty and load the identical advice from the disposable project's AGENTS.md as a standing instruction.

Use a fresh directory and process for each run. Load AGENTS.md explicitly in every arm, empty except for the standing condition. Use the same task prompt, fixture, three local standard input/output tools, 12 tool attempts, 14 model turns and 90 seconds per run. Disable built-in tools and session persistence. Never send the hidden source or grade to the client. Record the first accepted submission even if the client later stops. A missing submission is an unsuccessful assignment with unknown method and outcome. Halt for a model switch, broken isolation or a systematic transport fault. Do not silently replace trials.

## Decision

Measure correct submissions per assignment and numeric totals submitted without passing every distinct page check. Score an incomplete response as correct only on a defective import. Compare complete validation on intact imports separately from correct rejection on defective imports. Report abstentions, repeated calls, tool counts, missing evidence and provider-estimated cost.

Compare recall with each other condition using matched case differences averaged over repeats. Show uncertainty by resampling the eight whole cases with replacement. Keep repeated attempts together. Treat a ten percentage point gain in correct completion against every alternative with no more premature totals as worth further study. Require positive lower bounds for all three descriptive 95% intervals before recommending expansion. This small pilot cannot establish equivalence or general effectiveness. Report any efficiency gains separately. Keep the original proof, retrieval order and project policy unchanged. Return the comparison to the owner before any further phase.
