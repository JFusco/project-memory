---
status: "implemented"
executed: true
evidence: ["tests/unit/agents/connection.test.ts", "tests/unit/sessions/connection.test.ts"]
source_tool: "codex"
source: "First-message plan, isolated connection increment"
topics: ["private-memory"]
digest: "5fd864a0ad7aa47bc5763aa166b7d865411391dcae380de320cb48782f6230e4"
---

# Reserve one live interactive connection

Require a trusted launcher to establish the primary chat, provider, client, checkout and live transport before any future task selection. Preserve the manual route. Reserve an unbound session under the existing unique constraint and exclude it from task lists.

Test independent local transports, disconnect, revocation and failed cleanup. Replace only an exact abandoned reservation after witnessed termination. Leave unsupported hosts disconnected.
