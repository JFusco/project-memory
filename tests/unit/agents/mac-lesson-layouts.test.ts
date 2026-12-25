import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { storeFile } from "../../../server/store/file.ts";
import { initializeDiscovery } from "../../../server/store/discovery.ts";
import { initializeSelection } from "../../../server/store/schema.ts";
import { initializeProofs } from "../../../server/store/proof.ts";
import { initializeShares } from "../../../server/store/sharing.ts";
import { initializeInbox } from "../../../server/store/inbox.ts";
import { initializeProvenance } from "../../../server/store/provenance.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";

for (const version of [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
  test(
    "Mac collections read without upgrading or writing layout " + version,
    async (t) => {
      const { home, repo } = fixture(t, false);
      const { project } = repo;
      const { file } = storeFile(home, project, false);
      const base =
        version >= 11 ? version - 6 : version >= 8 ? version - 3 : version;
      access(home, project, (s) => {
        if (base === 3) initializeSelection(s.db);
        if (base === 4) initializeDiscovery(s.db);
        if (base >= 5) setLearning(s, project, true);
        if (base >= 6) initializeProofs(s.db);
        if (base === 7) initializeShares(s.db);
        if (version >= 8) initializeInbox(s.db);
        if (version >= 11) initializeProvenance(s.db);
        assert.equal(
          s.db.prepare("PRAGMA user_version").get()?.user_version,
          version,
        );
      });
      const snapshot = readFileSync(file);
      for (const kind of ["pending", "saved"]) {
        const input = {
          action: "list",
          kind,
          checkout: repo.root,
          source: home,
          page: 0,
        };
        const reply = await reviewOnMac(input);
        if (version < 8)
          assert.deepEqual(reply, {
            state: version < 5 ? "unsupported" : "no-inbox",
          });
        else
          assert.deepEqual(reply.data?.value, {
            items: [],
            totals: { pending: 0, saved: 0 },
            more: false,
            withheld: 0,
            full: false,
          });
      }
      assert.ok(readFileSync(file).equals(snapshot));
      if (base < 5) return;
      access(home, project, (s) => setLearning(s, project, false));
      for (const kind of ["pending", "saved"]) {
        assert.deepEqual(
          await reviewOnMac({
            action: "list",
            kind,
            checkout: repo.root,
            source: home,
            page: 0,
          }),
          { state: "learning-off" },
        );
      }
    },
  );
}
