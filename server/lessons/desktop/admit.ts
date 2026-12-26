import { atDesktopTarget } from "../../projects/desktop-target.ts";
import { sources, sourceId } from "../../projects/desktop-sources.ts";
import { reservationTimeout } from "../../projects/reservation-timeout.ts";
import { queueTime, maintain } from "../../retention/desktop.ts";
import {
  type Queue,
  queueExists,
  withQueue,
} from "../../store/desktop-queue.ts";
import { submissionCard } from "../inbox/submission-card.ts";
import { stage } from "./stage.ts";

// Bind only sources approved when this authenticated connection started.
// In particular, an old helper cannot inherit a fresh enrollment.
function pin(directory: string, build: string, clock: () => number) {
  try {
    if (!queueExists(directory)) return;
    // Open an existing queue for recovery. SQLite may have to roll back
    // a hot journal before the first read, even when no new drafts arrive.
    return withQueue(directory, {}, (q) => {
      const now = queueTime(clock);
      if (now >= q.latest) maintain(q, now);
      const { grants } = sources(q);
      const approved = grants.filter((e) => e.build === build);
      return { generation: q.generation, location: q.location, approved };
    });
  } catch {
    throw Error("Desktop drafts unavailable");
  }
}

export function connectDesktop(
  directory: string,
  build: string,
  clock: () => number = Date.now,
) {
  const pinned = pin(directory, build, clock);
  return (
    checkout: string,
    raw: unknown,
    live: () => boolean,
    accept: () => boolean,
    deadline: number,
  ) => {
    try {
      const source = pinned?.approved.find((e) => e.root === checkout);
      if (!source || !pinned || !Number.isFinite(deadline)) return;
      const until = Math.min(deadline, performance.now() + 2500);
      const check = () => {
        reservationTimeout(until);
        if (live() !== true) throw Error("Unavailable sender");
        reservationTimeout(until);
      };
      check();
      const { root, home, checkoutId, stamp } = source;
      const authorized = (q: Queue) => {
        if (
          q.location !== pinned.location ||
          q.generation !== pinned.generation
        )
          return false;
        const grant = sources(q).grants.find((e) => e.stamp === stamp);
        return (
          !!grant &&
          grant.build === build &&
          grant.qualification === source.qualification &&
          sourceId(grant) === sourceId(source)
        );
      };
      // Maintain the authorized queue before opening the project, even if
      // the enrolled checkout is no longer available.
      if (
        !withQueue(directory, { deadline: until }, (q) => {
          if (!authorized(q)) return false;
          maintain(q, queueTime(clock));
          return true;
        })
      )
        return;
      atDesktopTarget(
        directory,
        root,
        home,
        checkoutId,
        ({ target, revision, verify }) => {
          if (sourceId(target) !== sourceId(source)) return;
          const { project, tree, epoch } = target;
          const card = submissionCard({ project, tree, epoch, revision }, raw);
          if (!card) return;
          withQueue(
            directory,
            {
              deadline: until,
              beforeCommit(q) {
                check();
                maintain(q, queueTime(clock));
                reservationTimeout(until);
              },
            },
            (q) => {
              if (!authorized(q)) throw Error("Source unavailable");
              verify(q.file);
              const now = queueTime(clock);
              maintain(q, now);
              reservationTimeout(until);
              if (accept() !== true) throw Error("Refused reservation");
              stage(q, stamp, revision, card, now);
              check();
              verify(q.file);
              maintain(q, queueTime(clock));
            },
          );
        },
        until,
      );
    } catch {
      // A caller cannot distinguish refusal, a duplicate or a lost receipt.
    }
  };
}
