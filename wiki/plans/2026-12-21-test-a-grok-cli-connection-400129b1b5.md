---
status: "implemented"
executed: true
evidence: ["tests/unit/viewer/mac-grok.test.ts and a signed Grok CLI 2.0.25 isolated check of the packaged tool and disconnection."]
source_tool: "codex"
source: "JFusco/project-memory#281"
topics: ["client-setup"]
digest: "400129b1b51d4af93f64d9b0abd8ddc4d25ba037cd97660efdfc87823e17eccd"
---

# Test a Grok CLI connection

1. Use the same empty checkout, restricted tool list and cleanup as the other Terminal clients. Share offline isolation with the Codex CLI test. Keep each app’s launch and discovery independent.
2. Verify the signed native Grok 2.0.25 app with a separate temporary home. Require a successful local check, exactly one baseline tool and a fresh process showing that the registration is gone.
3. Check how Terminal and desktop hook names, imported settings and missing event IDs affect recording. Require separate evidence for the user, delivery and task before automatic access. Do not change any real configuration.
4. Test failures, cancellation and data retention with fake clients. Exercise the Mac controls with synthetic data. Verify the signed, installed command and independently review before merge.
