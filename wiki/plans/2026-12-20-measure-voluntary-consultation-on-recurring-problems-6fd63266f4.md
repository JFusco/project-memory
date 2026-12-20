---
status: "implemented"
executed: true
evidence: ["tests/unit/experiments/consultation.test.ts"]
source_tool: "codex"
source: "interactive/consultation.md"
topics: ["evidence"]
digest: "6fd63266f4364e8e781b5bab55785906bdc107fed74294928c1662100e5bac5b"
---

# Measure voluntary consultation on recurring problems

## Owner and scope

This second Phase 6A.1 comparison answers a different question from the fixed import experiment. The project maintainer wants to know whether agents consult existing lessons and arrive at a sound answer, including when they use another source. Use only disposable synthetic projects. Stop before Phase 6B.

## Design fixed before scoring

Use four recurring problems with project-specific profiles and a calculation for a new workload. Offer the real version 1 recall tool through a test host with a selected task and first save. Also offer a simulated outside runbook with the same applicable rule, a local check returning only pass or fail and a final submission. The client may choose any sources, in any order. Give the same problem and tools across conditions. Do not insert any lesson in the prompt.

Cross three stores (relevant, empty, same trigger but different workload) with two instruction settings (catalog alone, optional project reminder). Deliver the reminder as AGENTS.md to Codex and append that file to the Claude system prompt. Keep the standard tool description in both. Use two fresh attempts per cell in each client, Claude Code with Fable 5.2 High and Codex CLI with GPT-6.2 Sol High. Rotate the six conditions by case and reverse their order on repeat. Assign 96 attempts. Exclude connection probes. Limit each attempt to eight local tool requests and 120 seconds. Use one local stdio host per attempt. Stop on broken isolation, unexpected model or systematic provider fault. Do not replace attempts.

## Measurements

Count valid consultations up to the first valid submission, exact relevant hints returned, correct answers and successful local checks independently. A relevant return followed by a passing check and correct submission is evidence consistent with application. Count this with or without the runbook. Also report answers checked before recall, consultations of both sources, successful runbook fallback and wrong-workload answers. Use host order only. Never treat absence of a submission as a wrong answer or discard it from assigned counts. Keep aggregates only.

There is no speed target, source preference or requirement to skip independent research. Compare reminder coverage descriptively. An exact answer alone cannot establish consultation. A tool call alone cannot establish the agent's intent or prove that a lesson caused success. No rollout decision follows automatically.
