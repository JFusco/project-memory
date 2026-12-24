---
status: "implemented"
executed: true
evidence: ["server/lessons/compile.ts", "scripts/mac/dashboard/compile-lessons.mjs", "tests/unit/lessons/packaged.test.ts"]
source_tool: "repository"
source: "/private/tmp/pm-admission.PryrY50k/delivery-plan.md"
topics: ["architecture"]
digest: "d4a5400e1428574e138567a58f7fc3a7bd68420f8dbe9810906db4e3e5725f7a"
---

# Prepare private lesson checks before signing the Mac app

1. Measure first use in separate processes. Distinguish a returned tool reply from a committed disposable draft. Keep any synthetic latency separate from ordinary timings. A validation success followed by a failed commit cannot identify the exception by itself.
2. Keep the existing schema snapshots, text filters, explicit field checks and Ajv options. Keep lazy validation in source. Give the compiler its own module and limit the Ajv dependency to that module. Leave the Desktop transport and all deadlines and authorization checks unchanged.
3. Generate the same five validators with the pinned standalone compiler in the offline Mac build. Bind the one generated CommonJS Unicode dependency directly to a signed sibling, check the emitted form, include its license and reject unexpected dependencies. Package only the generated validator module and required runtime. Never generate inside the tracked checkout.
4. Test the source and packaged behavior on valid, malformed, mutated, Unicode and private inputs. Exercise all five public checks with the shipped runtime. Test post-stage expiry, recovery and duplicate suppression with disposable data. Verify the signed release separately from a diagnostic copy with a simulated sender. Only an ordinary user-authored Desktop turn reaching the native review inbox can demonstrate live capture.
