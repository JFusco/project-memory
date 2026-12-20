---
status: "implemented"
executed: true
evidence: ["tests/unit/experiments/reconciliation.test.ts"]
source_tool: "codex"
source: "interactive/import-comparison.md"
topics: ["evidence"]
digest: "cd89db9acf4a231e8c2738099a08d1381717c7837046e5dda26616a2ab3fbe2b"
---

# Compare guidance on revisioned imports

## Question

Does offering a specific correction improve both line selection and the total over simpler options? Test synthetic projects only. Keep Phase 6B on hold. Use Claude Code with Fable 5.2 High and Codex CLI with GPT-6.2 Sol High. Treat these as two client and model combinations. Do not attribute a difference between them to the model or client alone.

## Design fixed before scoring

Use all eight fixtures with no exclusions based on performance. Cover equal counts, out-of-order versions, withdrawals, retries, cutoffs, obsolete conflicts, mixed histories and two blocking conflicts. Give everyone the same rules, data and tools. Derive hidden keys independently of the live client. Make a scripted wrong selection with a valid preview, a stale run and a late check fail to earn undue credit.

Use a separate synthetic training task to recover each hint through Project Memory v1. Supply that frozen text before work starts. Do not instrument the product or require an agent report. Compare these five conditions.

- No advice.
- Neutral text matched in characters to the specific hint.
- A general reminder to review the deliveries and total.
- A specific correction covering the revision filter, equal counts, exact retries and previewing the final selection.
- That same correction as a standing AGENTS.md instruction, with no hint in the prompt.

Assign each condition two fresh runs per case and client, shuffled within case and repeat. Use seeds 61301 for Claude and 61302 for Codex. First run each case once per client without advice for calibration. Report those 16 separately from the 160 assigned comparisons. Exclude connection probes. Use fresh temporary directories, no session persistence, local stdio, eight tool attempts and a 120-second time limit. Halt on broken isolation, a model switch or a systematic provider fault. Keep missing submissions in the denominator with method and result unknown. Never replace a scored attempt.

## Decision rule

Grade the first valid submission against the required line set and total. A conflict requires no lines and minus one. Track exact selection, totals, exact-set numeric previews, numeric submissions without one, tool attempts, repeated calls and available output token counts. Keep only aggregate results. Report separately per client.

Compare specific recall against every alternative by averaging the two repeats per case. Form descriptive 95% intervals by resampling eight whole cases with replacement. Require at least ten percentage points higher correctness, positive lower bounds against every alternative and no increase in unpreviewed numeric submissions on either client before recommending expansion. A ceiling or inconclusive comparison cannot demonstrate equivalence. Return results to the owner regardless of outcome.
