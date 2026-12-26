import assert from "node:assert/strict";
import { connectReports } from "../../../../server/lessons/inbox/report-delivery.ts";
import type { RetentionSender } from "../../../../server/lessons/inbox/retention.ts";

const until = () => performance.now() + 5000;
type Setup = { directory: string; caller: RetentionSender };

// Each process binds independently before the parent releases either writer.
process.once("message", ({ directory, caller }: Setup) => {
  const send = connectReports(
    directory,
    caller.checkout,
    () => caller,
    until(),
  );
  process.once("message", ({ raw, loseReply }) => {
    let reserved = false;
    send(raw, () => (reserved = true), until());
    assert.ok(reserved);
    // Simulate losing the connection after commit but before acknowledgement.
    if (loseReply) process.exit(74);
    process.disconnect();
  });
  process.send!("ready");
});
