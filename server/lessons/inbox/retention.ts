import { learningEpoch } from "../../projects/learning.ts";
import { membership } from "../../projects/proposal-membership.ts";
import {
  present,
  type Registration,
} from "../../projects/proposal-registry.ts";
import type { ProposalOrigin } from "../../projects/proposal-writers.ts";
import { reservationTimeout } from "../../projects/reservation-timeout.ts";
import { access, type Store } from "../../store/access.ts";
import { readRoster, withRoster } from "../../store/proposal-roster.ts";
import { proposalSender } from "./sender.ts";

// Only the authenticated launcher supplies this evidence. Its exclusion check
// alone proves neither foreground ancestry nor a particular primary session.
export type RetentionSender = {
  agent: string;
  build: string;
  checkout: string;
  channel: "review" | "read" | "retain";
  client: "terminal" | "desktop";
  foreground: boolean;
  excluded: boolean;
  primary: boolean;
};
type Publication = {
  active: boolean;
  stamp: string;
  group: string;
  generation: string;
};

export function connectRetention(
  directory: string,
  checkout: string,
  current: () => RetentionSender | undefined,
  published: (body: string, stamp: string) => Publication | undefined,
  joinUntil: number,
) {
  function select(body: string, until: number) {
    const caller = current();
    if (
      caller?.channel !== "retain" ||
      caller.client !== "terminal" ||
      caller.foreground !== true ||
      caller.excluded !== false ||
      caller.checkout !== checkout
    )
      throw Error("Retention unavailable");
    const { agent, build } = caller;
    const sender = proposalSender(directory, checkout, agent, build);
    const live = sender(body, until);
    const { stamp, intake } = live.writer;
    const grant = intake?.retention;
    const wave = published(body, stamp);
    if (
      !grant ||
      intake.paused ||
      (grant.audience === "primary" && caller.primary !== true) ||
      wave?.active !== true ||
      wave.stamp !== stamp ||
      wave.group !== grant.group ||
      wave.generation !== intake.generation
    )
      throw Error("Retention unavailable");
    const key = JSON.stringify([
      live.binding,
      agent,
      build,
      grant.group,
      grant.audience,
    ]);
    reservationTimeout(until);
    return { ...live, key };
  }

  const pinned = readRoster(directory, (body) => select(body, joinUntil).key);
  return function authorized<T>(
    until: number,
    reserve: () => boolean,
    run: (s: Store, origin: ProposalOrigin, group: Registration[]) => T,
    clock: () => number = Date.now,
  ) {
    return withRoster(
      directory,
      false,
      (lock) => {
        const { key, origin, group } = select(lock.body, until);
        if (key !== pinned) throw Error("Retention changed");
        const { home, project, epoch, revision } = origin;
        let reserved: Store | undefined;
        let installing: boolean | undefined;
        function verify() {
          if (!reserved) return;
          const live = select(lock.body, until);
          const state = membership(reserved, epoch, live.group);
          installing ??= !state.installed;
          if (
            live.key !== pinned ||
            live.origin.revision !== revision ||
            learningEpoch(reserved, project) !== epoch ||
            state.incomplete
          )
            throw Error("Retention changed");
          if (
            installing &&
            live.group.some(
              (e) =>
                e.root !== checkout && e.writers.length && !present(e, until),
            )
          )
            throw Error("Writer checkout changed");
          live.target.verify();
          lock.verify();
        }
        return access(
          home,
          project,
          (s) => run(s, origin, group),
          false,
          clock(),
          verify,
          (s) => {
            reserved = s;
            verify();
            if (reserve() !== true) throw Error("Reservation refused");
            verify();
          },
          until,
        );
      },
      until,
    );
  };
}
