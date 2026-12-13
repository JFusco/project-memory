'use strict';

const { branch, title, body } = require('./refresh-pr.cjs');

const previousHeadReads = 4;
const previousHeadWaitMs = 5_000;

async function readRefreshPR({ read, wait, head, previousHead }) {
  for (let observation = 1; ; observation++) {
    const snapshot = read();
    const observedHead = snapshot?.headRefOid;
    const matchesCandidate = observedHead === head;
    const identity = {
      headRefOid: matchesCandidate || (Boolean(previousHead) && observedHead === previousHead),
      headRefName: snapshot?.headRefName === branch,
      baseRefName: snapshot?.baseRefName === 'main',
      isCrossRepository: snapshot?.isCrossRepository === false,
      title: snapshot?.title === title,
      body: typeof snapshot?.body === 'string' && snapshot.body.trim() === body,
    };
    const mismatches = Object.keys(identity).filter(field => !identity[field]);
    if (mismatches.length) {
      throw new Error(`Graphify pull request identity mismatch: ${mismatches.join(', ')}.`);
    }
    if (matchesCandidate) return snapshot;
    if (snapshot.state !== 'OPEN') {
      throw new Error('Graphify pull request state must be OPEN to wait on the previous headRefOid.');
    }
    if (observation === previousHeadReads) {
      throw new Error(`Graphify pull request headRefOid still shows previous tip ${previousHead} after ${observation} reads. Expected candidate ${head}.`);
    }
    await wait(previousHeadWaitMs);
  }
}

module.exports = { readRefreshPR };
