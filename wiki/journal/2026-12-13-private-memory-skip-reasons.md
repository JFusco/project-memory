---
issue: 'https://github.com/JFusco/project-memory/issues/8'
issues: ['https://github.com/JFusco/project-memory/issues/8']
topics: [private-memory]
plans: [2026-12-13-explain-skipped-events-and-preserve-useful-topics-90a737b4e8.md]
---
# Explain skipped events without storing rejected input

A total cannot distinguish a missing topic from a protected prompt. [Private memory](../topics/private-memory.md) now keeps fixed counts alongside the existing total. Older counts have no recoverable explanation. Search and expiration still operate on saved records.

An isolated comparison used six synthetic development prompts and five known tool names. The prior filter saved two prompts and one tool. The revised filter saved all eleven. Both rejected five controls covering sensitive, oversized, unrecognized and unsupported inputs. This small exercise measures the chosen examples only. The [regression tests](../../tests/unit/capture/reasons.test.ts) cover upgrades, task separation, privacy and accepted summaries.
