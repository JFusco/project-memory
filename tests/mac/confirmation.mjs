import { fixture } from "../fixture.ts";
import { proofFixture } from "../unit/lessons/proof.ts";
import { proposalDriver } from "./proposal-driver.mjs";

// A separate signed relay keeps the third writer out of the other Mac
// checks. Exercise the packaged engine with a real socket receive timeout.
export async function confirmation(bundle) {
  const cleanup = [];
  const context = { after: (fn) => cleanup.push(fn) };
  try {
    const temp = fixture(context, false);
    await proposalDriver(bundle, temp.root, proofFixture(context), true);
  } finally {
    for (const close of cleanup.reverse()) close();
  }
}
