---
topics: [private-memory]
plans: [2026-12-19-protect-existing-stores-before-handoff-changes-c0081d7648.md]
issue: 'https://github.com/jfusco/project-memory/issues/42'
issues: ['https://github.com/jfusco/project-memory/issues/42']
---

# Check storage before writing

The previous setup path could reset a newer version and run expiry in a store of unknown layout. A failed operation could still commit that maintenance.

The shared entry point now distinguishes exclusive creation from opening an existing file. It checks the version, catalog, project and search configuration inside the write transaction before allowing setup or expiry. A recognized older version 1 layout can still receive its missing additions.

Synthetic tests cover a reset version with a newer marker, incompatible layouts, overlapping creation and hot journal recovery. The [storage tests](../../tests/unit/store/compatibility.test.ts) check normal access and enablement. [Recovery](../../tests/unit/store/recovery.test.ts) checks that SQLite can restore committed rows without application expiry.

Older programs lack this guard. Keep them away from any incompatible store. Manual handoffs still require explicit task binding.
